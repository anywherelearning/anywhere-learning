import { pgTable, uuid, text, integer, boolean, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';

/**
 * Per-member app state (kids profile, the plan, completions, library status),
 * synced across devices. Mirrors what the client keeps in localStorage; this
 * row is the source of truth when signed in. Keyed by Clerk id.
 */
export const memberState = pgTable('member_state', {
  clerkId: text('clerk_id').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull(),
  stripeCustomerId: text('stripe_customer_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  shortDescription: text('short_description').notNull(),
  priceCents: integer('price_cents').notNull(),
  compareAtPriceCents: integer('compare_at_price_cents'),
  stripePriceId: text('stripe_price_id').notNull(),
  // Bundles have blobUrl = '' (empty string) because the Stripe webhook
  // expands a bundle purchase into child product orders. The download
  // endpoint only ever reads blobUrl from individual products. NOT NULL is
  // enforced at the column level; the value is simply unused for bundles.
  blobUrl: text('blob_url').notNull(),
  imageUrl: text('image_url'),
  previewBlobUrl: text('preview_blob_url'),
  category: text('category').notNull(),
  isBundle: boolean('is_bundle').default(false).notNull(),
  bundleProductIds: text('bundle_product_ids'),
  activityCount: integer('activity_count'),
  ageRange: text('age_range'),
  sortOrder: integer('sort_order').default(0).notNull(),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('idx_products_active_category').on(table.active, table.category),
  index('idx_products_active_sort').on(table.active, table.sortOrder),
  index('idx_products_stripe_price').on(table.stripePriceId),
]);

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  stripeSessionId: text('stripe_session_id').notNull(),
  amountCents: integer('amount_cents').notNull(),
  status: text('status').default('completed').notNull(),
  purchasedAt: timestamp('purchased_at').defaultNow().notNull(),
}, (table) => [
  index('idx_orders_user_status').on(table.userId, table.status),
]);

export const downloads = pgTable('downloads', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
  ipAddress: text('ip_address'),
});

export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  /** Legacy: kept nullable for the migration. New reviews use productSlug. */
  productId: uuid('product_id').references(() => products.id),
  /** New canonical key — activity slug from lib/fallback-products.ts. */
  productSlug: text('product_slug'),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  /** Snapshot of the author's display name at write time. Avoids re-fetching
   *  Clerk on every review render. */
  authorName: text('author_name'),
  /** Snapshot of the author's Clerk profile image URL at write time. */
  authorImageUrl: text('author_image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_reviews_product').on(table.productId),
  index('idx_reviews_product_slug').on(table.productSlug),
  index('idx_reviews_user_product').on(table.userId, table.productId),
  index('idx_reviews_user_slug').on(table.userId, table.productSlug),
]);

export const deviceTokens = pgTable('device_tokens', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id'),
  token: text('token').notNull().unique(),
  platform: text('platform').notNull(), // 'ios' | 'android'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_device_tokens_user').on(table.userId),
  index('idx_device_tokens_platform').on(table.platform),
]);

// ─────────────────────────────────────────────────────────────────────────────
// Membership subscriptions ($99/yr founder, $129/yr standard). Written by the
// Stripe webhook (customer.subscription.* + invoice.paid), read by the access
// tier resolver in lib/access. During a free trial the Stripe status is
// 'trialing' and currentPeriodEnd holds the trial end date.
// ─────────────────────────────────────────────────────────────────────────────
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  stripeCustomerId: text('stripe_customer_id').notNull(),
  stripeSubscriptionId: text('stripe_subscription_id').notNull(),
  stripePriceId: text('stripe_price_id').notNull(),
  status: text('status').notNull(), // 'active' | 'trialing' | 'canceled' | 'past_due' | 'incomplete'
  currentPeriodEnd: timestamp('current_period_end').notNull(),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_subscriptions_user_status').on(table.userId, table.status),
  uniqueIndex('idx_subscriptions_stripe_sub').on(table.stripeSubscriptionId),
  index('idx_subscriptions_stripe_customer').on(table.stripeCustomerId),
]);

// ─────────────────────────────────────────────────────────────────────────────
// RETAINED (unused): trial download ledger. Built when trials allowed a capped
// number of downloads. Trials are now view-only (downloading is a paid-member
// benefit), so nothing reads or writes this table. Kept to avoid a migration;
// drop in a dedicated migration if we're sure the capped-trial model is gone
// for good.
// ─────────────────────────────────────────────────────────────────────────────
export const trialDownloads = pgTable('trial_downloads', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  slug: text('slug').notNull(),
  downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('idx_trial_downloads_user_slug').on(table.userId, table.slug),
]);

// ─────────────────────────────────────────────────────────────────────────────
// Stripe webhook idempotency ledger. Stripe delivers each event at-least-once,
// so duplicates are expected. The webhook inserts the event id here before
// processing; a conflict means "already handled" and the handler early-returns.
// Makes replay-safety a guarantee instead of relying on every side effect
// (emails, Kit tags) happening to be idempotent on its own.
// ─────────────────────────────────────────────────────────────────────────────
export const stripeEvents = pgTable('stripe_events', {
  /** Stripe event id, e.g. evt_1ABC… — the natural primary key. */
  id: text('id').primaryKey(),
  type: text('type'),
  receivedAt: timestamp('received_at').defaultNow().notNull(),
});

/**
 * Per-recipient send log for throttled transactional emails. The Stripe event
 * idempotency above stops the SAME event replaying; this stops DIFFERENT events
 * for the same person spamming them — e.g. someone who starts membership
 * checkout five times gets five distinct `checkout.session.expired` events, but
 * should only get one "I held your spot" email. We record (email, kind) on send
 * and skip if a matching row exists inside the throttle window.
 */
export const sentEmails = pgTable('sent_emails', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Lowercased recipient address. */
  email: text('email').notNull(),
  /** Email category, e.g. 'abandoned_checkout'. */
  kind: text('kind').notNull(),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
}, (table) => [
  index('idx_sent_emails_email_kind').on(table.email, table.kind),
]);

/**
 * One-tap exit survey for cancellation emails. A row is created when a
 * cancellation email goes out; its uuid doubles as the opaque token in the
 * email's reason links (so no email address ever appears in a URL). The
 * /api/exit-reason endpoint fills in `reason` when a link is clicked.
 */
export const exitSurveys = pgTable('exit_surveys', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Lowercased recipient address. */
  email: text('email').notNull(),
  /** Which cancellation moment: 'trial-cancel' | 'member-cancel'. */
  kind: text('kind').notNull(),
  /** Billing plan at cancellation: 'annual' | 'monthly'. */
  plan: text('plan').default('annual').notNull(),
  /** One-tap reason key ('price' | 'time' | 'engagement' | 'ages' | 'other'), null until clicked. */
  reason: text('reason'),
  reasonAt: timestamp('reason_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const referrals = pgTable('referrals', {
  id: uuid('id').defaultRandom().primaryKey(),
  referrerUserId: uuid('referrer_user_id').references(() => users.id).notNull(),
  referrerEmail: text('referrer_email').notNull(),
  code: text('code').notNull().unique(),
  stripePromoId: text('stripe_promo_id').notNull(),
  referralCount: integer('referral_count').default(0).notNull(),
  rewardStripePromoCode: text('reward_stripe_promo_code'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('idx_referrals_user').on(table.referrerUserId),
  index('idx_referrals_email').on(table.referrerEmail),
]);

export const referralConversions = pgTable('referral_conversions', {
  id: uuid('id').defaultRandom().primaryKey(),
  referralId: uuid('referral_id').references(() => referrals.id).notNull(),
  referredEmail: text('referred_email').notNull(),
  stripeSessionId: text('stripe_session_id').notNull(),
  convertedAt: timestamp('converted_at').defaultNow().notNull(),
}, (table) => [
  index('idx_referral_conversions_referral').on(table.referralId),
]);

/**
 * One free guided activity per email address.
 *
 * Each idea-list category gives away a different complete activity (normally
 * $5.99 each). Without a ledger, one person could walk the eight category pages
 * and collect the lot, which both devalues the guides and removes the reason to
 * join. The first claim is honoured; any later attempt is told what they already
 * have and pointed at the membership for the rest.
 *
 * Keyed on the lowercased email, not a cookie: localStorage is one devtools
 * click away. A second email address defeats it, but that trades a PDF for
 * another subscriber, which is a trade worth taking.
 *
 * Callers must treat this as best-effort. If the database is unreachable the
 * claim check fails OPEN and the signup still succeeds: losing a subscriber is
 * worse than losing a guide.
 */
export const guideClaims = pgTable('guide_claims', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Lowercased, trimmed email address. */
  email: text('email').notNull(),
  /** Activity slug claimed, e.g. 'kitchen-science-lab'. */
  activitySlug: text('activity_slug').notNull(),
  /** Idea category the claim came through, for attribution. */
  source: text('source'),
  claimedAt: timestamp('claimed_at').defaultNow().notNull(),
}, (table) => [
  // One claim per address. The insert relies on this for its ON CONFLICT.
  uniqueIndex('idx_guide_claims_email').on(table.email),
]);

// ─────────────────────────────────────────────────────────────────────────────
// Member activity log. One row every time a member or trial opens a guide in
// the in-app viewer ('view') or saves the PDF ('download'). Written fire-and-
// forget by /api/view/activity and /api/download/activity.
//
// Two jobs:
//   1. Visibility: which guides get downloaded most, how each member uses the
//      library (see scripts/download-stats.ts).
//   2. The download cap: members may download DOWNLOAD_CAP_PER_WINDOW distinct
//      guides per rolling DOWNLOAD_CAP_WINDOW_DAYS (lib/membership.ts). Viewing
//      is never capped. See lib/activity-events.ts.
// ─────────────────────────────────────────────────────────────────────────────
export const activityEvents = pgTable('activity_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  /** Activity slug, e.g. 'kitchen-science-lab'. */
  slug: text('slug').notNull(),
  /** 'view' (in-app reader) | 'download' (PDF saved to device). */
  kind: text('kind').notNull(),
  /** Access tier at the time: 'member' | 'trial'. */
  tier: text('tier').notNull(),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  // The cap query: this user's downloads in the last N days.
  index('idx_activity_events_user_kind_created').on(table.userId, table.kind, table.createdAt),
  // Stats: most/least downloaded guides.
  index('idx_activity_events_slug_kind').on(table.slug, table.kind),
]);

// ─────────────────────────────────────────────────────────────────────────────
// Skills Map one-time purchases (Oct 2026). Account-free: keyed by email and
// the Stripe Checkout session, never a Clerk user. Read by the owner-offer
// check (20% off the first year within 72h) and the download link.
// ─────────────────────────────────────────────────────────────────────────────
export const mapPurchases = pgTable('map_purchases', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Lowercased buyer email from Stripe Checkout. */
  email: text('email').notNull(),
  stripeSessionId: text('stripe_session_id').notNull(),
  amountCents: integer('amount_cents').notNull(),
  /** Bought within the course window, so the Directions Challenge is included. */
  bonus: boolean('bonus').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('idx_map_purchases_session').on(table.stripeSessionId),
  index('idx_map_purchases_email_created').on(table.email, table.createdAt),
]);

/**
 * Prepaid membership time with no Stripe subscription behind it: gifts,
 * ESA / charter orders (Odyssey), co-op and school licenses, comps. Access
 * resolves to 'member' while startsAt <= now < endsAt and not revoked
 * (lib/access.ts). Nothing renews: no card, no auto-charge. Managed from
 * /admin/grants via lib/access-grants.ts.
 */
export const accessGrants = pgTable('access_grants', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  /** Lowercased recipient email, kept for the admin list and reminders. */
  email: text('email').notNull(),
  /** 'gift' | 'odyssey' | 'charter' | 'coop' | 'school' | 'comp' */
  source: text('source').notNull(),
  /** Gift giver's name, shown in the welcome email ("A gift from Grandma Jo"). */
  giftFrom: text('gift_from'),
  /** Personal message from the gift giver, shown in the welcome email. */
  giftMessage: text('gift_message'),
  /** Who paid, for gift checkouts (the buyer's receipt email). */
  buyerEmail: text('buyer_email'),
  /** Stripe Checkout session that paid for it (gift checkout). Unique, so a
   *  replayed webhook can't grant twice. */
  stripeSessionId: text('stripe_session_id'),
  /** Free-text admin note: order number, co-op name, invoice ref. */
  note: text('note'),
  /** Future for a scheduled gift: access and the welcome email start then. */
  startsAt: timestamp('starts_at').defaultNow().notNull(),
  endsAt: timestamp('ends_at').notNull(),
  revokedAt: timestamp('revoked_at'),
  /** Activation done: Kit tags, Clerk badge, welcome email (or skipped by
   *  choice). Null on a scheduled gift until its startsAt passes. */
  welcomeSentAt: timestamp('welcome_sent_at'),
  /** "Your year ends soon" email sent (once, ~14 days before endsAt). */
  reminderSentAt: timestamp('reminder_sent_at'),
  /** End-of-grant housekeeping done (Kit tags swapped to lapsed). */
  endedAt: timestamp('ended_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('idx_access_grants_user_ends').on(table.userId, table.endsAt),
  index('idx_access_grants_ends').on(table.endsAt),
  uniqueIndex('idx_access_grants_stripe_session').on(table.stripeSessionId),
]);

/**
 * School invoices (Dec 2026): a school board or program pays for a family's
 * membership by invoice (SD8 Elev8 DESK, SD47 PIE, ...). Billed in CAD and
 * paid by EFT to the bank account on the district's vendor file, so there is
 * no Stripe object behind it. The family's access is an access grant
 * (source 'school'), linked by grantId. Created from /admin/invoices.
 */
export const schoolInvoices = pgTable('school_invoices', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Sequential, shown as INV-1001. Unique. */
  number: integer('number').notNull(),
  /** District or program name, e.g. "School District No. 8 (Kootenay Lake), Elev8 DESK". */
  billTo: text('bill_to').notNull(),
  /** Mailing address / attention line, free text, may hold line breaks. */
  billToAddress: text('bill_to_address'),
  billToEmail: text('bill_to_email'),
  /** The school's purchase order or request reference, if they gave one. */
  poNumber: text('po_number'),
  studentName: text('student_name').notNull(),
  /** Lowercased email of the parent who uses the membership. */
  familyEmail: text('family_email').notNull(),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').notNull().default('cad'),
  serviceStart: timestamp('service_start').notNull(),
  serviceEnd: timestamp('service_end').notNull(),
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
  /** Days after issuedAt the payment is due. */
  dueDays: integer('due_days').notNull().default(30),
  paidAt: timestamp('paid_at'),
  voidedAt: timestamp('voided_at'),
  grantId: uuid('grant_id').references(() => accessGrants.id),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('idx_school_invoices_number').on(table.number),
]);

/**
 * One row per family in a paid group program (A Reason to Learn, see
 * lib/reason-to-learn.ts). The seat count for the 15-family cap reads this.
 * Written by the Stripe webhook (handleProgramPurchase). A refund sets
 * refundedAt, which frees the seat.
 */
export const programEnrollments = pgTable('program_enrollments', {
  id: uuid('id').defaultRandom().primaryKey(),
  /** Program group, e.g. '2027-02' (first A Reason to Learn group). */
  cohort: text('cohort').notNull(),
  /** Lowercased parent email (Stripe checkout email). */
  email: text('email').notNull(),
  firstName: text('first_name'),
  /** 'new' (gets a 12-month grant) | 'member' (already has the library). */
  tier: text('tier').notNull(),
  /** 'full' (one payment; the 2-payment option was dropped) */
  plan: text('plan').notNull(),
  /** What the first checkout charged, in cents. */
  amountCents: integer('amount_cents').notNull(),
  /** Unique, so a replayed webhook can't take two seats. */
  stripeSessionId: text('stripe_session_id').notNull(),
  /** Two-pay only: the 2-invoice subscription. */
  stripeSubscriptionId: text('stripe_subscription_id'),
  grantId: uuid('grant_id').references(() => accessGrants.id),
  refundedAt: timestamp('refunded_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('idx_program_enrollments_session').on(table.stripeSessionId),
]);
