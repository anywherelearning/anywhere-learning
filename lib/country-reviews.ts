// ─── "Kids Rate the Countries": open linkable asset (Dec 2026) ───
//
// Real reviews my kids wrote (in French) at the end of each country on our
// 2025-26 trip, from our family travel site. Scores and reasons are theirs,
// translated from French. Nothing invented. Other people's names (friends,
// a shop cashier, a Spanish teacher) are left out on purpose, and the kids
// are "my son" and "my daughter" only. Amelie OK'd publishing them (Dec 3 2026).
//
// Open on purpose (no email form): the blank scorecard is the free, useful
// part other sites link to, and the real reviews are what no one else has.
// Countries from the current trip get added only after the family has left
// them (public copy says "Central America" while they're there).

export const CR_SLUG = 'kids-country-review';
export const CR_URL = `https://anywherelearning.co/ideas/${CR_SLUG}`;
export const CR_PDF_PATH = '/printables/kids-country-review-scorecard.pdf';
export const CR_PDF_BW_PATH = '/printables/kids-country-review-scorecard-bw.pdf';
export const CR_PUBLISHED = '2026-12-03';

export const CR = {
  title: 'Kids Rate the Countries: Our Out-of-100 Travel Scorecard',
  seoTitle: 'Travel Scorecard for Kids: How My Kids Rate a Country',
  metaDescription:
    'At the end of every country, my kids score it out of 100 and justify every score. Their real reviews, plus a free two-sided scorecard with prompts.',
  intro:
    'At the end of every country we travel through, my son and my daughter each write a review, and so do we, the parents. Ten categories, ten points each, and every score needs a justification: what was good first, then why points came off. Then we compare our scores and talk about them, and sometimes we go back to an old review after seeing another country to ask whether we would still give the same score. Here are the kids’ real reviews from our trip through Central America, and a free scorecard with prompts your kids can use on any trip, even a weekend away.',
  summary:
    'A kids’ travel scorecard is a review where children rate a place in ten categories, out of ten points each, and justify every score: first what was good, then why points came off. It turns a trip into real math (adding and comparing scores, decimals included) and real opinion writing (defending a judgment with evidence), with no worksheet in sight.',
};

export const CATEGORIES = [
  'Nature and animals',
  'Beaches and ocean',
  'Food and drinks',
  'People and welcome',
  'Safety and comfort',
  'Transport and getting around',
  'Weather and climate',
  'Activities and fun',
  'Culture and traditions',
  'Cleanliness and environment',
] as const;

/** Prompts printed under each category on the scorecard, to help kids think of examples. */
export const CATEGORY_PROMPTS: Record<(typeof CATEGORIES)[number], string> = {
  'Nature and animals': 'What animals did you see? Jungle, mountains, volcanoes, rivers? Too many bugs?',
  'Beaches and ocean': 'Warm or cold water? Waves, sand, shade? Crowded or empty? Jellyfish or strong currents? (Mountain trip? Use lakes and rivers.)',
  'Food and drinks': 'Your favourite dish or drink? New foods you tried? Restaurants, markets, the grocery store?',
  'People and welcome': 'Were people friendly and patient? Did you make friends? Could you understand each other?',
  'Safety and comfort': 'Did you feel safe walking around? How did you sleep? Was the place you stayed comfortable?',
  'Transport and getting around': 'Bus, taxi, car, boat or walking? Easy to find? How much did it cost? How were the roads?',
  'Weather and climate': 'Sun, rain, heat, cool evenings? Did the weather ever stop your plans?',
  'Activities and fun': 'The best thing you did? Sports, parks, hikes? Any days with nothing to do?',
  'Culture and traditions': 'Language, music, celebrations, history, special foods? What is different from home?',
  'Cleanliness and environment': 'Clean streets, beaches and parks? Garbage? Could you drink the tap water?',
};

export interface KidReview {
  who: 'My son' | 'My daughter';
  /** One score per CATEGORIES entry, same order. */
  scores: number[];
  /** A few of their own reasons, translated from French. */
  quotes: { category: (typeof CATEGORIES)[number]; score: number; text: string }[];
}

export interface CountryReview {
  key: string;
  country: string;
  stay: string;
  photo: string;
  photoAlt: string;
  /** CSS object-position so faces stay in a wide crop. */
  photoPosition: string;
  son: KidReview;
  daughter: KidReview;
}

export const COUNTRIES: CountryReview[] = [
  {
    key: 'panama',
    country: 'Panama',
    stay: 'Two months, November 2025 to January 2026',
    photo: '/images/country-review/panama.jpg',
    photoPosition: '50% 30%',
    photoAlt: 'Brother and sister sitting on the hood of a brightly painted bus in Panama',
    son: {
      who: 'My son',
      scores: [9, 9, 8, 7, 9, 10, 7, 7, 8, 7],
      quotes: [
        { category: 'Nature and animals', score: 9, text: 'The nature and the animals are extraordinary, but I take off 1 point because there are too many mosquitoes.' },
        { category: 'Transport and getting around', score: 10, text: 'Transport was always easy to find and the prices were super low. For example, a 15 km taxi ride costs $4.' },
        { category: 'Food and drinks', score: 8, text: 'At restaurants the food is delicious, but it loses points because when you want to cook at home, there isn’t enough variety at the grocery store.' },
        { category: 'Cleanliness and environment', score: 7, text: 'Panama is super beautiful, but THE GARBAGE! There is too much garbage.' },
      ],
    },
    daughter: {
      who: 'My daughter',
      scores: [7, 8, 10, 8.5, 9, 10, 8, 8, 9, 7],
      quotes: [
        { category: 'Beaches and ocean', score: 8, text: 'I took points off because there was no shade and because I got stung by a jellyfish.' },
        { category: 'People and welcome', score: 8.5, text: 'I made a few friends. I took off some points because sometimes locals didn’t answer us, or made us pay more because we’re tourists.' },
        { category: 'Culture and traditions', score: 9, text: 'I take off 1 point because it’s sometimes hard to communicate: they answer as fast as lightning when we try to speak Spanish.' },
        { category: 'Weather and climate', score: 8, text: 'Two points off because the heat sometimes gave me a headache, and the rain stopped some of our activities.' },
      ],
    },
  },
  {
    key: 'costa-rica',
    country: 'Costa Rica',
    stay: 'One month, early 2026',
    photo: '/images/country-review/costa-rica.jpg',
    photoPosition: '50% 40%',
    photoAlt: 'Two kids relaxing in chairs set in a shallow pool in Costa Rica',
    son: {
      who: 'My son',
      scores: [10, 9, 10, 10, 8, 8, 10, 10, 10, 9],
      quotes: [
        { category: 'Food and drinks', score: 10, text: 'Unlike Panama, there were lots of choices at the grocery store, so we didn’t just eat wraps and salads.' },
        { category: 'People and welcome', score: 10, text: 'People smiled and said “Pura Vida” when we walked past. They also made the effort to speak Spanish more slowly when they saw we didn’t understand.' },
        { category: 'Safety and comfort', score: 8, text: 'I always felt safe, but I take off points because every time we went to the beach or a waterfall, someone had to stay with our things.' },
        { category: 'Transport and getting around', score: 8, text: 'We had our own car, so we could go where we wanted. Two points off because some roads to the waterfalls were extreme and badly built.' },
      ],
    },
    daughter: {
      who: 'My daughter',
      scores: [10, 10, 10, 10, 9, 8, 10, 10, 9, 9],
      quotes: [
        { category: 'Food and drinks', score: 10, text: 'Every time we went to a restaurant I had a casado. Seriously, I’m not even exaggerating, the best meal I have eaten in my life.' },
        { category: 'Transport and getting around', score: 8, text: 'The roads were sometimes dangerous. Once, we crossed a bridge so narrow we had to fold in the mirrors and get out of the car.' },
        { category: 'Safety and comfort', score: 9, text: 'I take off a point because the neighbours’ dogs were always barking at us and there were lizards in our house.' },
        { category: 'Culture and traditions', score: 9, text: 'Apart from the food, I didn’t learn much about their culture. But everything seems to go slower, and I really liked that vibe.' },
      ],
    },
  },
  {
    key: 'el-salvador',
    country: 'El Salvador',
    stay: 'One month, early 2026',
    photo: '/images/country-review/el-salvador.jpg',
    photoPosition: '50% 55%',
    photoAlt: 'Brother and sister on a giant rainbow wing swing above the hills of El Salvador',
    son: {
      who: 'My son',
      scores: [8, 8, 10, 10, 9, 8, 9, 9, 9, 8],
      quotes: [
        { category: 'Nature and animals', score: 8, text: 'Volcanoes, waterfalls and national parks are very beautiful. I take off two points because there aren’t as many animals as in Costa Rica and Panama.' },
        { category: 'Safety and comfort', score: 9, text: 'There wasn’t a moment I didn’t feel safe. The only reason I take off a point is that the water wasn’t drinkable.' },
        { category: 'Transport and getting around', score: 8, text: 'Most roads were really nice, but I also take off points because most of our activities were really far from the house.' },
        { category: 'Culture and traditions', score: 9, text: 'What I liked most about the culture is pupusas, and learning how to make them.' },
      ],
    },
    daughter: {
      who: 'My daughter',
      scores: [7.5, 8, 10, 10, 7, 10, 8.5, 10, 7, 8],
      quotes: [
        { category: 'Nature and animals', score: 7.5, text: 'Points off because we didn’t see many animals, but we were lucky to see the country’s national bird, the turquoise-browed motmot.' },
        { category: 'Safety and comfort', score: 7, text: 'I always felt safe, but there were scary masks on the walls, photos of people watching me while I slept, and a springy bed. Last thing before I stop complaining: the outdoor kitchen was too hot and full of mosquitoes when I did the dishes.' },
        { category: 'People and welcome', score: 10, text: 'Everyone I met was really kind. I always felt welcome.' },
        { category: 'Weather and climate', score: 8.5, text: 'Sunshine wall to wall, except the last week, when it was a bit too hot to do anything but swim.' },
      ],
    },
  },
];

export const total = (scores: number[]) => scores.reduce((a, b) => a + b, 0);

export const HOW_TO = [
  { label: 'Score each category out of 10', text: 'Start at 10 and only take points off. Half points are allowed (our daughter gave 8.5 more than once).' },
  { label: 'Justify the score: the good first', text: 'Start with what earned the points (warm water, the best casado ever), then explain what took points off (mosquitoes, a jellyfish, a bridge too narrow for the mirrors). If they can’t say why, the point stays.' },
  { label: 'Add it up out of 100', text: 'Ten scores, half points included. Then compare with the last country, and with what they expected before the trip.' },
  { label: 'Everyone reviews, then talk', text: 'We parents fill one in too. Then we compare our scores around the table and talk about where we disagree. Why did one person give the food a 10 and another an 8?' },
  { label: 'Go back to old reviews', text: 'After the next country, reread an old review. Now that you have seen somewhere else, would you still give the same score? Changing your mind for a reason is part of the point.' },
  { label: 'Give them readers', text: 'We post ours on a small family website so grandparents and friends can follow along. Writing for real readers changes how carefully kids write.' },
];

export const AGES = [
  { ages: 'Ages 6 to 8', text: 'Pick five categories, give each a score and say out loud one thing that was good and one thing that took points off. A parent writes it down.' },
  { ages: 'Ages 9 to 11', text: 'All ten categories, a sentence on what was good and a sentence for each point taken off, then add up the total, decimals included.' },
  { ages: 'Ages 12 to 14', text: 'Full review in paragraphs, then compare countries: which category changed most, and why? Work out an average across trips.' },
];

export const WHAT_IT_BUILDS = [
  'Math: adding ten scores with half points, comparing totals, spotting which category pulled a score down.',
  'Writing: an opinion backed by evidence, which is the backbone of every persuasive essay.',
  'Noticing: grocery store variety, road quality, the price of a taxi. Kids start paying attention to how a place actually works.',
  'Comparing: by the third country, the reviews start sounding like “unlike Panama…”, which is real analysis.',
  'Changing your mind with evidence: rereading an old review after seeing a new place, and deciding whether the score still holds.',
  'Listening: hearing a parent or sibling defend a different score, and defending yours back.',
];

export const FAQ: { q: string; a: string }[] = [
  {
    q: 'What categories should kids use to review a country?',
    a: 'We use ten, each out of 10: nature and animals, beaches and ocean, food and drinks, people and welcome, safety and comfort, transport, weather, activities and fun, culture and traditions, and cleanliness. They are a starting point: add, remove or change any category to fit your trip and your kids, like swapping beaches for ski hills or adding museums or wildlife spotting.',
  },
  {
    q: 'Does a travel scorecard work for a short trip?',
    a: 'Yes. It works for a weekend away, a new town, a campground or a museum. Fewer categories for a short trip, and the rule stays the same: say what was good, then why points came off.',
  },
  {
    q: 'What age can kids write a country review?',
    a: 'From about 6 with help: five categories, a score, and one good thing and one point off said out loud. By 9 to 11 kids can write all ten with reasons, and by 12 to 14 they can compare countries and average their scores.',
  },
];
