import { getPlanActivities } from '@/lib/plan-activities';
import { getPostBySlug } from '@/lib/blog';
import type { MonthActivity, MonthSection, SectionExtras } from '@/components/account/ThisMonthView';

// ─── Add each new month as its own block. Everything below builds itself. ───
// The page switches on its own at midnight Eastern on the 1st: it shows the
// block for the current month, or the newest one already started. So next
// month can ship early and waits until its day.
// `category` values must match a real activity category (lib/categories).
const SEPTEMBER_2026 = {
  month: 'September',
  // The calendar in the hero is built from this, so it lands on the right weekdays.
  year: 2026,
  intro: 'A fresh focus, a seasonal set, and one family challenge. New every month.',
  skill: {
    // Six Self-Management picks (no overlap with any other month's set).
    slugs: [
      'time-energy-planner',     // map energy, build a real daily plan, test it
      'problem-solver',          // find why something keeps happening, build a fix
      'boredom-toolkit',         // handle empty time without a screen
      'teach-it-to-learn-it',    // plan a real lesson and deliver it
      'travel-day',              // plan a full day trip: budget, itinerary, backup
      'nature-choice-boards',    // self-directed picks, kid chooses and owns it
    ],
    // Calm teal-green reads "steady and organized", distinct from the warm
    // harvest rust in the seasonal set below.
    accent: '#3E8577',
    accentDeep: '#28584F',
    eyebrow: 'Skill of the month',
    title: 'The month of owning your day',
    blurb:
      'September hands everyone a fresh calendar, whatever school looks like at your place. This month is about handing over the controls: kids planning real days, managing their own time and energy, and finding out that a day you run yourself feels completely different from one you get dragged through.',
    extras: {
      // 1 · Read this — an internal blog post. Its hero image is pulled in
      // automatically from lib/blog.ts (keep the slug in sync).
      read: { slug: 'time-management-for-kids', title: 'How to Teach Kids Time Management (By Age, With Real Examples)' },
      // 2 · Read together — a younger and an older pick. Cover images live in
      // /public/books/; `link` points at the official author/publisher page.
      books: [
        { ages: 'Ages 8–12', title: 'Get Organized Without Losing It', author: 'Janet S. Fox', cover: '/books/get-organized-without-losing-it.jpg', link: 'https://bookshop.org/book/9781631981739' },
        { ages: 'Ages 11–14', title: 'What Do You Really Want?', author: 'Beverly K. Bachel', cover: '/books/what-do-you-really-want.jpg', link: 'https://bookshop.org/book/9781631980305' },
      ],
      // 3 · Extra — the flexible card. Swap it every month. Items with a `url`
      // render as links; items without render as bullets. VERIFY links first.
      extra: {
        title: 'Hand over the controls',
        items: [
          { label: 'Put a big month calendar where everyone can reach it, and let kids add their own things to it.' },
          { label: 'Let each kid plan one full family day this month, start to finish: timing, food, budget.' },
          { label: 'When they forget something, let the forgetting do the teaching. Rescue less than feels comfortable.' },
        ],
      },
      mindset: "Kids don't learn to manage their time by having it managed for them. Every plan you hand over is a rep, even the ones that flop. The goal is a kid who runs their day instead of waiting to be told what's next.",
    },
  },
  seasonal: {
    // Harvest + fall set, all from the reserve pool so nothing overlaps
    // another month or the Own Your Day skill set above. Farmers market leads.
    // Kept to the five that genuinely fit harvest season — no padding to six.
    slugs: [
      'farmers-market-challenge', // shop the harvest with a real budget
      'backyard-campout-planner', // one last campout before the cold sets in
      'nature-data-tracker',      // track the season turning: leaves, temps, daylight
      'nature-walk-task-cards',   // crunchy-leaf walks with a mission
      'square-foot-safari',       // watch one small patch change as fall arrives
    ],
    // Harvest rust (pumpkins / turning leaves), distinct from the business terracotta.
    accent: '#B5622F',
    accentDeep: '#6E3413',
    eyebrow: 'Seasonal pick',
    title: 'Harvest and fall kickoff',
    blurb:
      "The season turns this month, and it's the best kind of classroom. This set follows the harvest from market stall to dinner table and gets you outside while the leaves do their thing, starting with a farmers market run on a real budget.",
    extras: {
      // Universal (not homeschool-specific) — useful for any family this time of year.
      read: { slug: 'seasonal-scavenger-hunts', title: 'Free Seasonal Nature Scavenger Hunts (Spring, Summer, Fall, Winter)' },
      books: [
        { ages: 'Ages 6–10', title: 'We Gather Together', author: 'Wendy Pfeffer', cover: '/books/we-gather-together.jpg', link: 'https://bookshop.org/book/9780147512826' },
        { ages: 'Ages 10–14', title: 'My Side of the Mountain', author: 'Jean Craighead George', cover: '/books/my-side-of-the-mountain.jpg', link: 'https://bookshop.org/book/9780141312422' },
      ],
      // Real-world harvest outings and one make-it-together project.
      extra: {
        title: 'Taste the season',
        items: [
          { label: 'Find a u-pick farm or orchard nearby and let the kids handle the picking and the paying.' },
          { label: 'Preserve one thing together: applesauce, dried apple rings, or a small batch of freezer jam. Label it with the date.' },
          { label: 'Start a fall bucket list on the fridge and let everyone add to it all month.' },
        ],
      },
      mindset: "Kids notice the season changing when you give them a reason to look. A month of tracking what the trees are doing and where dinner comes from beats a worksheet about leaves every time.",
    },
  },
  challenge: {
    title: 'Hand over the morning',
    // One line for the calendar card; the full text sits under "How it works".
    short: "Mornings belong to the kids. Your job: don't remind them.",
    text:
      "For the month, mornings belong to the kids. Waking up, breakfast, getting dressed, packing what they need, ready on time. Your job is the hard part: don't remind them. Expect a rough first week, keep a streak chart on the fridge, and watch what happens by week three. The point isn't a perfect morning. It's a kid who finds out they can run one without you.",
  },
};

const OCTOBER_2026 = {
  month: 'October',
  // The calendar in the hero is built from this, so it lands on the right weekdays.
  year: 2026,
  intro: 'A fresh focus, a seasonal set, and one family challenge. New every month.',
  skill: {
    // Six Critical Thinking picks (no overlap with any other month's set).
    slugs: [
      'secret-code-lab',         // make and crack real codes
      'bread-lab',               // predict, test, change one thing, explain
      'decomposition-detective', // a slow mystery in a jar: what breaks this down?
      'camouflage-challenge',    // prove a rule of camouflage with a fair test
      'probability-lab',         // test what's likely against what actually happens
      'what-if-scenario-lab',    // think a problem through before it happens
    ],
    // Deep detective blue, distinct from the dusk plum of the seasonal set.
    accent: '#3F5A8A',
    accentDeep: '#263A5E',
    eyebrow: 'Skill of the month',
    title: 'The month of thinking like a detective',
    blurb:
      "October is for asking how we know what we know. This month kids crack codes, run real experiments, and solve slow mysteries, and every one of them runs on the same moves a detective uses: notice, guess, test, and change your mind when the evidence says so.",
    extras: {
      // 1 · Read this — an internal blog post. Its hero image is pulled in
      // automatically from lib/blog.ts (keep the slug in sync).
      read: { slug: 'critical-thinking-for-kids', title: 'Critical Thinking for Kids: How to Raise a Kid Who Thinks for Themselves' },
      // 2 · Read together — a younger and an older pick. Cover images live in
      // /public/books/; `link` points at the official author/publisher page.
      books: [
        { ages: 'Ages 8–11', title: 'Encyclopedia Brown, Boy Detective', author: 'Donald J. Sobol', cover: '/books/encyclopedia-brown-boy-detective.jpg', link: 'https://bookshop.org/book/9780142408889' },
        { ages: 'Ages 10–14', title: 'The Westing Game', author: 'Ellen Raskin', cover: '/books/the-westing-game.jpg', link: 'https://bookshop.org/book/9780142401200' },
      ],
      // 3 · Extra — the flexible card. Swap it every month. Items with a `url`
      // render as links; items without render as bullets. VERIFY links first.
      extra: {
        title: 'Set up a detective kit',
        items: [
          { label: 'A small notebook, a pencil, and a magnifying glass in a box by the door. Clues go in the notebook.' },
          { label: 'Read one Encyclopedia Brown case out loud at dinner and stop before the answer. Everyone guesses first.' },
          { label: 'When a kid asks you a question this month, answer with one of your own: "What do you think? How could we find out?"' },
        ],
      },
      mindset: "The goal isn't a kid who always has the right answer. It's a kid who can tell a guess from a fact, and knows how to check. Every time they change their mind because of evidence, that's the skill working.",
    },
  },
  seasonal: {
    // Spooky season, all from the reserve pool so nothing overlaps another
    // month or the detective set above. Kept to the four that genuinely fit;
    // no padding to six.
    slugs: [
      'body-owners-manual', // what a scare does to your heart rate, measured
      'creature-habitat',   // invent a creature of the night and keep it alive
      'radio-drama-studio', // a spooky radio drama, scripted and recorded
      'party-planner-math', // a Halloween or harvest party on a real budget
    ],
    // Dusk plum, distinct from the detective blue above.
    accent: '#7A4E7E',
    accentDeep: '#4A2B4D',
    eyebrow: 'Seasonal pick',
    title: 'Spooky season, for real',
    blurb:
      "Everyone's thinking about things that go bump in the night, so use it. Measure what a minute of jumping does to your heart, invent a creature built for the dark, record a spooky radio drama, and plan the party on a real budget. However your family does October, there's something here.",
    extras: {
      read: { slug: 'backyard-science-experiments', title: 'Backyard Science Experiments: 15 No-Prep Ideas Kids Can Do Today' },
      books: [
        { ages: 'Ages 5–8', title: 'Stellaluna', author: 'Janell Cannon', cover: '/books/stellaluna.jpg', link: 'https://bookshop.org/book/9780358086994' },
        { ages: 'Ages 8–12', title: 'In the Dark: The Science of What Happens at Night', author: 'Lisa Deresti Betik', cover: '/books/in-the-dark.jpg', link: 'https://bookshop.org/book/9781525301094' },
      ],
      extra: {
        title: 'After dark',
        items: [
          { label: 'Take a night walk with flashlights. Stop, switch them off for one minute, and count every sound you hear.' },
          { label: 'Carve the pumpkin, then keep one piece in a jar by the window and watch what happens to it all month.' },
          { label: 'Tell ghost stories by candlelight, then ask: what made that one scary? The answer is usually the writing.' },
        ],
      },
      mindset: "Kids love being a little bit scared, and that curiosity is worth using. Why do cats' eyes glow? Why does your heart pound at a scary part? A spooky question is still a real question.",
    },
  },
  challenge: {
    title: 'Says who?',
    // One line for the calendar card; the full text sits under "How it works".
    short: 'Anyone can ask "Says who?" about any claim. Then you check.',
    text:
      "For the month, anyone in the family can answer any claim with two words: \"Says who?\" A fact at dinner, a headline, an ad, something a friend said, something you said. Then you find out together: where did it come from, and how would we check? Keep a tally on the fridge of claims that held up and claims that didn't. The point isn't catching people out. It's a kid who stops taking things on trust, including from you.",
  },
};

const NOVEMBER_2026 = {
  month: 'November',
  // The calendar in the hero is built from this, so it lands on the right weekdays.
  year: 2026,
  intro: 'A fresh focus, a seasonal set, and one family challenge. New every month.',
  skill: {
    // Six Citizenship & Character picks (no overlap with any other month's set).
    slugs: [
      'community-impact',              // pick a real local problem and do something about it
      'neighbourhood-problem-spotter', // walk the block and notice what needs fixing
      'kindness-missions',             // small, real acts of kindness for people nearby
      'neighbourhood-interview',       // listen to someone's story and tell it with care
      'family-history-detective',      // the oldest person you know, and the stories nobody wrote down
      'decision-lab',                  // weigh what's fair and what's right, then choose
    ],
    // Deep cranberry, distinct from the candlelight ochre of the seasonal set.
    accent: '#9A3B4A',
    accentDeep: '#5E1F2A',
    eyebrow: 'Skill of the month',
    title: 'The month of giving back',
    blurb:
      "November is about the people around us. This month kids spot real problems on their own street, listen to the stories of people who came before them, and do something useful for someone else. Not a bake sale for a cause they've never met. Something close to home, that they can see working.",
    extras: {
      // 1 · Read this: an internal blog post. Its hero image is pulled in
      // automatically from lib/blog.ts (keep the slug in sync).
      read: { slug: 'community-impact-projects-for-kids', title: 'Community Impact Projects for Kids: 8 Real Ones to Start' },
      // 2 · Read together: a younger and an older pick. Cover images live in
      // /public/books/; `link` points at the official author/publisher page.
      books: [
        { ages: 'Ages 4–8', title: 'Last Stop on Market Street', author: 'Matt de la Peña', cover: '/books/last-stop-on-market-street.jpg', link: 'https://bookshop.org/book/9780399257742' },
        { ages: 'Ages 10–14', title: 'Seedfolks', author: 'Paul Fleischman', cover: '/books/seedfolks.jpg', link: 'https://bookshop.org/book/9780064472074' },
      ],
      // 3 · Extra: the flexible card. Swap it every month. Items with a `url`
      // render as links; items without render as bullets. VERIFY links first.
      extra: {
        title: 'Start close to home',
        items: [
          { label: 'Take one slow walk around the block together and list everything that could be better. Pick one thing a kid could actually fix.' },
          { label: 'Call or visit the oldest person in the family and let the kids ask the questions. Record it if they say yes.' },
          { label: "Ask a neighbour what would help them this month, then let the kids do it. Shovelling, raking, a meal, a fixed fence." },
        ],
      },
      mindset: "Kids don't learn to care about their community from a lecture about it. They learn it the first time they fix something real and someone notices. Keep it small, keep it local, and let them see the difference they made.",
    },
  },
  seasonal: {
    // Cozy season and gratitude, all from the reserve pool so nothing overlaps
    // another month or the giving-back set above. Kept to the three that
    // genuinely fit; no padding to six.
    slugs: [
      'swap-day-challenge',    // trade jobs for a day and find out what everyone else does
      'family-debate-night',   // a long dark evening, a good argument, everyone at the table
      'rube-goldberg-machine', // a big indoor build for the cold, rainy weekends
    ],
    // Candlelight ochre, distinct from the cranberry above.
    accent: '#A8742A',
    accentDeep: '#64420F',
    eyebrow: 'Seasonal pick',
    title: 'Cozy season and gratitude',
    blurb:
      "The days get short and everyone ends up inside. This set makes the most of it: a swap day where kids find out how much everyone else does around here, long evenings around the table, and one gloriously over-complicated machine to build on a rainy weekend.",
    extras: {
      read: { slug: 'family-debate-night-kids', title: 'Family Debate Night: How to Run One (With Topics by Age)' },
      books: [
        { ages: 'Ages 4–8', title: 'Thank You, Omu!', author: 'Oge Mora', cover: '/books/thank-you-omu.jpg', link: 'https://bookshop.org/book/9780316431248' },
        { ages: 'Ages 8–12', title: 'Pollyanna', author: 'Eleanor H. Porter', cover: '/books/pollyanna.jpg', link: 'https://bookshop.org/book/9781382052337' },
      ],
      extra: {
        title: 'Warm and together',
        items: [
          { label: 'Make one big pot of soup together on a cold day and let the kids decide who gets the extra bowls.' },
          { label: 'Keep a gratitude jar on the table. Anyone can drop a note in. Read them all on the last night of the month.' },
          { label: 'Pick one evening a week with no screens: a board game, a read-aloud, or a debate topic pulled from a hat.' },
        ],
      },
      mindset: "Gratitude isn't something you can make a kid say. It shows up when they've done the job themselves and finally see how much work it was. A swap day teaches more thank-yous than any reminder at the dinner table.",
    },
  },
  challenge: {
    title: 'The give-it-forward month',
    // One line for the calendar card; the full text sits under "How it works".
    short: 'Every family member does one useful thing for someone else each week.',
    text:
      "For the month, everyone in the family does one useful thing for someone outside the house each week. Rake a neighbour's leaves, drop off a meal, write a real letter, help someone carry something. Nobody has to announce it. Track them on the fridge with a mark for each one, and at the end of the month talk about which one felt best. The point isn't a good-deed count. It's a kid who starts noticing what other people need without being asked.",
  },
};

const DECEMBER_2026 = {
  month: 'December',
  year: 2026,
  intro: 'A fresh focus, a seasonal set, and one family challenge. New every month.',
  skill: {
    // Six Creativity & Making picks. December is busy, so the quick ones come
    // first and the multi-day builds wait for the winter break.
    slugs: [
      'household-orchestra', // a family concert from pots, jars and rubber bands
      'nature-crafts',       // handmade gifts from what the kids collect outside
      'board-game-studio',   // invent a game, playtest it, give it as a present
      'survival-base',       // the living-room fort, built for a real expedition
      'kinetic-sculpture',   // a sculpture that moves, for the long break days
      'build-a-museum',      // curate a family museum and open it on visiting day
    ],
    // Warm walnut, the colour of a workbench, distinct from the evergreen below.
    accent: '#8B5E3C',
    accentDeep: '#4F3220',
    eyebrow: 'Skill of the month',
    title: 'The month of making it by hand',
    blurb:
      "December is for making things. This month kids build a game the family will actually play, put on a concert with kitchen instruments, turn what they find outside into gifts, and fill the long break days with a fort or a museum of their own. Real things, made with their hands, that someone else gets to enjoy.",
    extras: {
      read: { slug: 'raise-creative-kids', title: 'How to Raise Creative Kids (Without Buying More Craft Supplies)' },
      books: [
        { ages: 'Ages 4–8', title: 'The Most Magnificent Thing', author: 'Ashley Spires', cover: '/books/the-most-magnificent-thing.jpg', link: 'https://bookshop.org/book/9781554537044' },
        { ages: 'Ages 10–14', title: 'The Boy Who Harnessed the Wind', author: 'William Kamkwamba and Bryan Mealer', cover: '/books/the-boy-who-harnessed-the-wind.jpg', link: 'https://bookshop.org/book/9780147510426' },
      ],
      extra: {
        title: 'Set up a making corner',
        items: [
          { label: 'Clear one shelf or one box for the month: tape, string, cardboard, scissors, glue. Kids can use anything in it without asking.' },
          { label: 'Keep the recycling for a week before it goes out. Boxes, tubes and jars are the best supplies you will ever have.' },
          { label: 'When something goes wrong, ask "what would you change for version two?" instead of fixing it for them.' },
        ],
      },
      mindset: "The best thing a kid can make in December isn't the prettiest one. It's the one they planned, got wrong, fixed and finished themselves. Let it look homemade. That's the point.",
    },
  },
  seasonal: {
    // Holidays and winter break, from the reserve pool so nothing overlaps
    // another month or the making set above.
    // The fan shows the first three, with the SECOND one in the middle on top:
    // keep the most holiday-specific pick (gift budget) in slot two.
    slugs: [
      'cultural-celebration-journal',     // how other families, near and far, celebrate this season
      'gift-budget-challenge',            // plan the holiday gifts with one real budget
      'imaginary-world',                  // a whole world to invent over the long break
      'invent-a-sport',                   // burn off energy with a game nobody has played before
      'theme-park',                       // design and open a theme park on a stay-home day
      'outdoor-movement-challenge-cards', // grab a card and go, for the snow days
    ],
    // Deep evergreen, distinct from the walnut above.
    accent: '#2F6B4F',
    accentDeep: '#1B3F2E',
    eyebrow: 'Seasonal pick',
    title: 'Holidays and the long break',
    blurb:
      "The holidays bring traditions, family, and a lot of days at home. This set makes the most of them: planning the gifts with a real budget, noticing how different families celebrate, inventing a whole world or a brand new sport, opening a theme park in the living room, and a deck of cards for the days you all need to get outside.",
    extras: {
      read: { slug: 'holiday-budget-challenge-kids', title: 'Holiday Budget Challenge for Kids: Let Them Plan the Gifts With Real Money' },
      books: [
        { ages: 'Ages 4–8', title: 'Celebrations Around the World', author: 'Katy Halford', cover: '/books/celebrations-around-the-world.jpg', link: 'https://bookshop.org/book/9781465483904' },
        { ages: 'Ages 8–12', title: 'The Phantom Tollbooth', author: 'Norton Juster', cover: '/books/the-phantom-tollbooth.jpg', link: 'https://bookshop.org/book/9780394820378' },
      ],
      extra: {
        title: 'Slow holiday days',
        items: [
          { label: "Ask each person to share one tradition from their own childhood at dinner. Let the kids pick one to try this year." },
          { label: 'Plan one "yes day" over the break where the kids plan the whole day, inside a budget you set.' },
          { label: 'Go outside every day, even for ten minutes. Snow, rain or sun, the mood of the whole house changes.' },
        ],
      },
      mindset: "Long breaks can feel like they need filling. They don't. Leave space, and kids start building, inventing and playing on their own. Your job is mostly to keep the cardboard coming.",
    },
  },
  challenge: {
    title: 'No-store gifts',
    short: 'This year every family member makes, does or gives one gift that never came from a store.',
    text:
      "For the month, everyone in the family gives at least one gift that wasn't bought. Something they made, something they cooked, or something they do for the person: a board game, a framed drawing, a jar of cookies, an hour of help, a coupon for a walk together. Plan them early on a list on the fridge so nobody runs out of time. The point isn't saving money. It's a kid who learns that the best gifts take thought and effort, and who gets to watch someone open something they made.",
  },
};

const JANUARY_2027 = {
  month: 'January',
  year: 2027,
  intro: 'A fresh focus, a seasonal set, and one family challenge. New every month.',
  skill: {
    // Six Real-World Math money picks. The Budget Challenge sits in slot two
    // (the middle of the fan, on top): it's the Jan 7 workshop guide too.
    slugs: [
      'savings-goal-tracker',      // pick something worth saving for and watch the number move
      'budget-challenge',          // a real budget for a real week, with real trade-offs
      'snack-mission',             // twenty dollars, one store, snacks for the whole family
      'smart-shopper',             // unit prices, sales and the question "is it really a deal?"
      'family-electricity-audit',  // find out what the lights and the toaster actually cost
      'clothing-swap-thrift-math', // a wardrobe refresh on a thrift-store budget
    ],
    // Deep ledger teal, distinct from the dawn coral of the seasonal set.
    accent: '#2E6E7E',
    accentDeep: '#183F49',
    eyebrow: 'Skill of the month',
    title: 'The month of money smarts',
    blurb:
      "January is a good month to talk about money, because everyone is already thinking about it. This month kids run a real budget for a week, save toward something they actually want, shop for the family with a fixed amount, and find out what the electricity bill is made of. Real money, real choices, and the math that comes with them.",
    extras: {
      read: { slug: 'teach-kids-about-money', title: 'How to Teach Kids About Money (Without an Allowance Chart)' },
      books: [
        { ages: 'Ages 4–8', title: 'Lemonade in Winter', author: 'Emily Jenkins', cover: '/books/lemonade-in-winter.jpg', link: 'https://bookshop.org/book/9780375858833' },
        { ages: 'Ages 8–12', title: 'Lunch Money', author: 'Andrew Clements', cover: '/books/lunch-money.jpg', link: 'https://bookshop.org/book/9780689866852' },
      ],
      extra: {
        title: 'Let them see the numbers',
        items: [
          { label: 'Hand over the grocery list and a set amount once this month. Let them decide what to swap when it goes over.' },
          { label: 'Show them one real bill, the electricity or the phone, and ask what they think each part of it pays for.' },
          { label: 'Pay for something small in cash and let them count the change. Cards hide the money; coins and bills make it real.' },
        ],
      },
      mindset: "Kids don't learn about money from being told it doesn't grow on trees. They learn it the first time they have a fixed amount, want two things, and have to choose. Let them choose, even when you'd choose differently. The lesson sticks either way.",
    },
  },
  seasonal: {
    // A fresh start, from the reserve pool so nothing overlaps another month
    // or the money set above. Kept to the three that truly fit the new year.
    // Slot two (the middle of the fan) is the most new-year pick.
    slugs: [
      'training-plan',        // thirty days to get better at one thing, tracked
      'time-capsule',         // a letter and a box for the kid they'll be next January
      'hard-thing-challenge', // pick one hard thing and stick with it
    ],
    // Winter dawn coral, distinct from the teal above.
    accent: '#B85F48',
    accentDeep: '#6B2F21',
    eyebrow: 'Seasonal pick',
    title: 'A fresh start',
    blurb:
      "A new year makes kids want to start something, so let them. This set turns that feeling into something real: thirty days of getting better at one thing, one hard thing they choose and stick with, and a time capsule for the kid they'll be next January.",
    extras: {
      read: { slug: 'back-to-homeschool-routines', title: 'Back-to-Homeschool Routines: How to Ease Into a New Year (Without the Meltdown)' },
      books: [
        { ages: 'Ages 4–8', title: 'Your Fantastic Elastic Brain', author: 'JoAnn Deak', cover: '/books/your-fantastic-elastic-brain.jpg', link: 'https://bookshop.org/book/9780982993804' },
        { ages: 'Ages 12+', title: 'The 7 Habits of Highly Effective Teens', author: 'Sean Covey', cover: '/books/the-7-habits-of-highly-effective-teens.jpg', link: 'https://bookshop.org/book/9781476764665' },
      ],
      extra: {
        title: 'Start small, start together',
        items: [
          { label: 'Skip the resolutions. Ask each person for one thing they want to be able to do by the end of winter.' },
          { label: 'Put a calendar on the fridge and let everyone mark the days they practised. A row of marks does more than a pep talk.' },
          { label: 'Pick one thing to drop this year, too. Fresh starts need room.' },
        ],
      },
      mindset: "Kids give up on new things right where it gets hard, and that's exactly where the learning is. Don't rescue them from the hard part. Sit with them in it, and remind them how far they've already come.",
    },
  },
  challenge: {
    title: 'The family money meeting',
    short: 'Once a week, the whole family sits down for ten minutes to talk about money.',
    text:
      "Once a week this month, hold a ten-minute family money meeting. Pick the same day and time. Look at one real thing together: the grocery receipt, a bill, what's left in someone's savings jar. Let the kids ask anything, and answer honestly at their level. Add one small decision they get to make, like where the family eats out or how to spend a set amount. The point isn't a lecture. It's a kid who grows up thinking money is something you can talk about, plan, and choose.",
  },
};

const MONTHS = [SEPTEMBER_2026, OCTOBER_2026, NOVEMBER_2026, DECEMBER_2026, JANUARY_2027];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The month to show right now, by the Eastern-time calendar. */
export function getThisMonth(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric' }).formatToParts(now);
  const y = Number(parts.find((p) => p.type === 'year')!.value);
  const m = Number(parts.find((p) => p.type === 'month')!.value);
  const key = (e: (typeof MONTHS)[number]) => e.year * 12 + MONTH_NAMES.indexOf(e.month);
  const today = y * 12 + (m - 1);
  const started = MONTHS.filter((e) => key(e) <= today).sort((a, b) => key(b) - key(a));
  return started[0] ?? MONTHS[0];
}

// Pull each Read-this blog post's hero image in from lib/blog.ts at build time.
function withHero(extras?: SectionExtras): SectionExtras | undefined {
  if (!extras?.read) return extras;
  const heroImage = getPostBySlug(extras.read.slug)?.heroImage;
  return { ...extras, read: { ...extras.read, heroImage } };
}

export function buildSection(
  meta: {
    category?: string;
    /** Explicit, ordered activity slugs — use to hand-pick a cross-area set. */
    slugs?: string[];
    /** With `category`: pull this one activity to the front. */
    featureSlug?: string;
    /** Override the section accent (else derived from the first activity). */
    accent?: string;
    accentDeep?: string;
    eyebrow: string;
    title: string;
    blurb: string;
    extras?: SectionExtras;
  },
  limit = 6,
): MonthSection {
  const all = getPlanActivities();
  let acts;
  if (meta.slugs && meta.slugs.length) {
    // Curated, cross-category list — keep the author's order, drop any typos.
    const bySlug = new Map(all.map((a) => [a.slug, a]));
    acts = meta.slugs.map((s) => bySlug.get(s)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  } else {
    acts = all.filter((a) => a.category === meta.category);
    // Pull a themed pick to the front so it never gets sliced off the end.
    if (meta.featureSlug) {
      const i = acts.findIndex((a) => a.slug === meta.featureSlug);
      if (i > 0) acts.unshift(acts.splice(i, 1)[0]);
    }
  }
  const activities: MonthActivity[] = acts.slice(0, limit).map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
    categoryLabel: a.categoryLabel,
    effort: a.effort,
    imageUrl: a.imageUrl ?? null,
    trackColor: a.trackColor,
    trackDeep: a.trackDeep,
    description: a.description ?? a.excerpt,
    href: `/api/download/activity/${a.slug}?view=1`,
  }));
  const accent = meta.accent ?? acts[0]?.trackColor ?? '#588157';
  const accentDeep = meta.accentDeep ?? acts[0]?.trackDeep ?? '#3d5c3b';
  return { eyebrow: meta.eyebrow, title: meta.title, blurb: meta.blurb, accent, accentDeep, activities, extras: withHero(meta.extras) };
}

