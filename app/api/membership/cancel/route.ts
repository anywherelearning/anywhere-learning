/**
 * POST /api/membership/cancel — the in-site cancel flow (/account/cancel).
 *
 * Body: { reason: ExitReasonKey, action: 'cancel' | 'monthly' }
 *
 * Every call records the one-tap reason first (exit_surveys), so the
 * cancellation email that follows skips its own survey (see the webhook's
 * createExitSurvey) and the owner alert can name the reason.
 *
 *   - 'cancel'  : sets cancel_at_period_end. Trials end with no charge, paid
 *                 members keep access until the end of what they paid for.
 *                 Same Stripe state the billing portal's "Cancel plan" sets,
 *                 so every existing webhook email/tag path still fires.
 *   - 'monthly' : annual paying members only (the "too expensive" fallback).
 *                 Attaches a subscription schedule: the current annual period
 *                 runs out untouched, then the plan continues at the monthly
 *                 price. No charge or proration today. The schedule releases
 *                 after the switch, leaving a normal monthly subscription.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { users, subscriptions, exitSurveys } from "@/lib/db/schema";
import { STRIPE_PRICES, planForPriceId } from "@/lib/stripe-prices";
import { EXIT_REASON_KEYS, exitReasonLabel } from "@/lib/exit-reasons";
import { subscribeAndTag } from "@/lib/convertkit";
import { sendOwnerAlertEmail } from "@/lib/resend";
import { standardLimiter, checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

function idOf(
  x: string | { id: string } | null | undefined,
): string | undefined {
  if (!x) return undefined;
  return typeof x === "string" ? x : x.id;
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimit(req, standardLimiter());
  if (limited) return limited;

  let clerkId: string | null = null;
  try {
    clerkId = (await auth()).userId;
  } catch {
    /* Clerk not configured */
  }
  if (!clerkId) return json(401, { error: "Sign in required." });

  const body = (await req.json().catch(() => ({}))) as {
    reason?: string;
    action?: string;
  };
  const reason = String(body.reason || "");
  const action =
    body.action === "monthly"
      ? "monthly"
      : body.action === "cancel"
        ? "cancel"
        : null;
  if (!EXIT_REASON_KEYS.has(reason) || !action) {
    return json(400, { error: "Please pick a reason first." });
  }

  const rows = await db
    .select({
      email: users.email,
      subId: subscriptions.stripeSubscriptionId,
      priceId: subscriptions.stripePriceId,
      status: subscriptions.status,
      cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
      periodEnd: subscriptions.currentPeriodEnd,
    })
    .from(subscriptions)
    .innerJoin(users, eq(subscriptions.userId, users.id))
    .where(
      and(
        eq(users.clerkId, clerkId),
        inArray(subscriptions.status, ["active", "trialing", "past_due"]),
      ),
    )
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);
  const row = rows[0];
  if (!row)
    return json(409, {
      error: "There is no membership to change on this account.",
    });

  const email = row.email.toLowerCase();
  const plan = planForPriceId(row.priceId);
  const isTrial = row.status === "trialing";

  if (
    action === "monthly" &&
    (isTrial || plan !== "annual" || row.status !== "active")
  ) {
    return json(409, {
      error:
        "Switching to monthly is only for yearly memberships that are already paid.",
    });
  }

  // 1. Record the reason before touching Stripe, so the webhook's emails and
  //    owner alert (which fire within seconds) can see it.
  try {
    await db.insert(exitSurveys).values({
      email,
      kind:
        action === "monthly"
          ? "member-switch-monthly"
          : isTrial
            ? "trial-cancel"
            : "member-cancel",
      plan,
      reason,
      reasonAt: new Date(),
    });
  } catch (err) {
    console.warn(
      "[membership/cancel] exit-survey insert failed (continuing):",
      err,
    );
  }

  try {
    const live = await stripe.subscriptions.retrieve(row.subId);
    const scheduleId = idOf(
      live.schedule as string | Stripe.SubscriptionSchedule | null,
    );

    if (action === "cancel") {
      // A pending monthly switch is a schedule, and Stripe won't set
      // cancel_at_period_end while one is attached. Release it first: the
      // subscription keeps its current annual period and simply ends.
      if (scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
      const sub = await stripe.subscriptions.update(row.subId, {
        cancel_at_period_end: true,
      });
      try {
        await db
          .update(subscriptions)
          .set({
            cancelAtPeriodEnd: sub.cancel_at_period_end ?? true,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, row.subId));
      } catch (err) {
        console.warn(
          "[membership/cancel] inline DB update failed (webhook will catch up):",
          err,
        );
      }
      try {
        await subscribeAndTag(email, [`exit-${reason}`]);
      } catch (err) {
        console.warn("[membership/cancel] kit tagging failed:", err);
      }
      return json(200, {
        ok: true,
        done: "canceled",
        isTrial,
        accessUntil: row.periodEnd.toISOString(),
      });
    }

    // action === 'monthly'
    if (live.cancel_at_period_end) {
      // They canceled earlier and came back: undo that first, then schedule.
      await stripe.subscriptions.update(row.subId, {
        cancel_at_period_end: false,
      });
    }
    if (!scheduleId) {
      const schedule = await stripe.subscriptionSchedules.create({
        from_subscription: row.subId,
      });
      const current = schedule.phases[0];
      try {
        await stripe.subscriptionSchedules.update(schedule.id, {
          end_behavior: "release",
          phases: [
            {
              // The annual period they already paid for, unchanged (price,
              // discounts and end date carried over from the live phase).
              items: current.items.map((i) => ({
                price: idOf(i.price)!,
                quantity: i.quantity ?? 1,
              })),
              start_date: current.start_date,
              end_date: current.end_date,
              discounts: (current.discounts || [])
                .map((d) =>
                  d.discount
                    ? { discount: idOf(d.discount)! }
                    : d.coupon
                      ? { coupon: idOf(d.coupon)! }
                      : null,
                )
                .filter(
                  (d): d is { discount: string } | { coupon: string } =>
                    d !== null,
                ),
              proration_behavior: "none",
            },
            {
              items: [{ price: STRIPE_PRICES.MEMBERSHIP_MONTHLY, quantity: 1 }],
              iterations: 1,
              proration_behavior: "none",
            },
          ],
        });
      } catch (err) {
        // Leave the member exactly as they were: detach the half-made
        // schedule (the subscription keeps its annual plan untouched).
        await stripe.subscriptionSchedules.release(schedule.id).catch(() => {});
        try {
          await sendOwnerAlertEmail({
            subject: `Monthly switch failed: ${email}`,
            text: `A yearly member tried to switch to monthly on the cancel page and Stripe refused.\nTheir annual plan is unchanged.\n\nEmail: ${email}\nError: ${err instanceof Error ? err.message : String(err)}`,
          });
        } catch {
          /* best effort */
        }
        throw err;
      }
    }
    try {
      await db
        .update(subscriptions)
        .set({ cancelAtPeriodEnd: false, updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, row.subId));
    } catch {
      /* webhook will catch up */
    }
    try {
      await sendOwnerAlertEmail({
        subject: `Switched to monthly instead of canceling: ${email}`,
        text: [
          "A yearly member was about to cancel and switched to monthly instead.",
          "",
          `Email: ${email}`,
          `Reason picked: ${exitReasonLabel(reason) ?? reason}`,
          `Yearly access runs until: ${row.periodEnd.toDateString()}`,
          "After that they pay $15 a month and can stop any month.",
        ].join("\n"),
      });
    } catch (err) {
      console.warn("[membership/cancel] owner alert failed:", err);
    }
    return json(200, {
      ok: true,
      done: "monthly",
      switchesOn: row.periodEnd.toISOString(),
    });
  } catch (err) {
    console.error("[membership/cancel]", err);
    return json(500, {
      error:
        "Something went wrong on our side. Please try again, or email info@anywherelearning.co and I will sort it out.",
    });
  }
}
