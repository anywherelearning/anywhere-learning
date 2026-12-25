/**
 * "Match what they're learning": a parent picks the concept their kid is
 * working on (in any curriculum, app or school) and gets the guides where the
 * kid really uses it.
 *
 * Hand-checked against guides/content/*.json, Dec 2026. Rules for editing:
 *  - Only list a guide if the kid actually DOES the concept in a step, card or
 *    level. A keyword in the text is not enough.
 *  - `how` is what the kid does, one line. If the concept only shows up in one
 *    level, say so ("At the Extend level, ...").
 *  - A concept needs at least 3 guides to be shown (learning-match.test.ts).
 *    Below that, it's a gap to fill with a new activity, not a thin match.
 *  - Travel guides are left out: a family at home can't use them this week.
 */

import type { PlanActivity } from './weekly-plan';
import { notifyLocalChanged } from './account-sync';

export type Subject = 'math' | 'language';

export interface ConceptMatch {
  slug: string;
  how: string;
}

export interface Concept {
  id: string;
  subject: Subject;
  label: string;
  /** Lowercase words a parent might type in the "Something else" box. */
  aliases: string[];
  matches: ConceptMatch[];
}

export const SUBJECTS: { id: Subject; label: string }[] = [
  { id: 'math', label: 'Math' },
  { id: 'language', label: 'Reading and writing' },
];

export const CONCEPTS: Concept[] = [
  // ---------------------------------------------------------------- math
  {
    id: 'adding',
    subject: 'math',
    label: 'Adding and subtracting',
    aliases: ['add', 'adding', 'addition', 'subtract', 'subtracting', 'subtraction', 'sums', 'rounding', 'estimating', 'regrouping', 'borrowing', 'carrying'],
    matches: [
      { slug: 'snack-mission', how: 'Rounds each price and keeps a running total to stay under $20.' },
      { slug: 'garage-sale-math', how: 'Makes change for real customers, then takes the costs off to find the profit.' },
      { slug: 'nature-data-tracker', how: 'Works out how much the numbers changed from one day to the next.' },
      { slug: 'budget-challenge', how: 'Adds up real prices for a day out and tracks what gets spent.' },
    ],
  },
  {
    id: 'multiplying',
    subject: 'math',
    label: 'Multiplying',
    aliases: ['multiply', 'multiplying', 'multiplication', 'times table', 'times tables', 'arrays'],
    matches: [
      { slug: 'kitchen-math-challenge', how: 'Turns one plate into a family meal: 4 sandwiches is 8 slices of bread.' },
      { slug: 'theme-park', how: 'Sets the prices, then works out what a family of four would spend in a day.' },
      { slug: 'party-planner-math', how: 'Multiplies guests by servings for every food on the list.' },
      { slug: 'fundraiser-challenge', how: 'If they pick a sponsored challenge, multiplies each pledge by the kilometres done.' },
      { slug: 'backyard-campout-planner', how: 'Multiplies the food per person by the number of campers, line by line.' },
      { slug: 'family-electricity-audit', how: 'Multiplies watts by hours, then by the rate, to find what each device costs.' },
    ],
  },
  {
    id: 'dividing',
    subject: 'math',
    label: 'Dividing',
    aliases: ['divide', 'dividing', 'division', 'long division', 'remainder', 'remainders'],
    matches: [
      { slug: 'party-planner-math', how: 'Divides cups into bottles, gets 4.5, and decides what to do with the leftover half.' },
      { slug: 'savings-goal-tracker', how: 'Divides what is left to save by what they save each week, then rounds up.' },
      { slug: 'farmers-market-challenge', how: 'Divides the price by the number of apples to find the better deal.' },
      { slug: 'clothing-swap-thrift-math', how: 'Divides the price by the number of wears to find what clothes really cost.' },
      { slug: 'gift-budget-challenge', how: 'Splits one amount across everyone on the list, even when it will not split evenly.' },
      { slug: 'road-trip-calculator', how: 'Divides distance by speed for the driving time, and by mileage for the fuel.' },
      { slug: 'garden-plot-planner', how: 'Divides the length of the bed by the spacing to see how many plants really fit.' },
    ],
  },
  {
    id: 'fractions',
    subject: 'math',
    label: 'Fractions',
    aliases: ['fraction', 'fractions', 'halves', 'quarters', 'thirds', 'mixed numbers', 'equivalent'],
    matches: [
      { slug: 'family-recipe-book', how: 'Cooks with and writes down amounts like 1½ cups. At the Extend level, rescales a recipe to serve 2 or 12.' },
      { slug: 'probability-lab', how: 'Folds a plate into 4 equal wedges, then works out the chance of landing on 1 in 4.' },
      { slug: 'people-scientist', how: 'Counts how many out of ten. At the Extend level, turns the tallies into fractions.' },
    ],
  },
  {
    id: 'decimals',
    subject: 'math',
    label: 'Decimals',
    aliases: ['decimal', 'decimals', 'decimal point', 'tenths', 'hundredths'],
    matches: [
      { slug: 'gift-budget-challenge', how: 'Splits $40 across six people and has to deal with $6.67 each.' },
      { slug: 'snack-mission', how: 'Rounds prices like $3.49 and $4.79 and adds them up. At the Extend level, keeps the exact total too.' },
      { slug: 'sports-stats-lab', how: 'Turns 12 goals from 30 shots into 0.4, then into 40%.' },
      { slug: 'family-electricity-audit', how: 'Multiplies decimals to find what the kettle costs each day.' },
      { slug: 'road-trip-calculator', how: 'Finds that 4.8 hours of driving is not 4 hours and 80 minutes.' },
    ],
  },
  {
    id: 'percentages',
    subject: 'math',
    label: 'Percentages',
    aliases: ['percent', 'percents', 'percentage', 'percentages', 'discount', 'discounts', 'sales tax', 'tax'],
    matches: [
      { slug: 'garage-sale-math', how: 'Prices each item at 10% to 30% of what it cost new.' },
      { slug: 'sports-stats-lab', how: 'Uses percentages to compare players who took a different number of shots.' },
      { slug: 'savings-goal-tracker', how: 'Works out what percent of the goal is saved after every deposit.' },
      { slug: 'clothing-swap-thrift-math', how: 'Works out the percent saved by buying secondhand.' },
      { slug: 'fundraiser-challenge', how: 'Works out how close the total is to the goal, as a percent.' },
      { slug: 'budget-challenge', how: 'Builds a 10% buffer into a real day out.' },
      { slug: 'gift-budget-challenge', how: 'Works out the tax in their head: 10%, then half of that for 5%.' },
    ],
  },
  {
    id: 'scaling',
    subject: 'math',
    label: 'Ratios and scaling',
    aliases: ['ratio', 'ratios', 'proportion', 'proportions', 'proportional', 'scaling', 'rates', 'unit rate', 'unit rates'],
    matches: [
      { slug: 'bread-lab', how: "Uses baker's percentages to scale a loaf up for the whole family." },
      { slug: 'kitchen-math-challenge', how: 'Scales the ingredients in each meal for everyone eating.' },
      { slug: 'farmers-market-challenge', how: 'Compares stalls by unit price, so different sizes can be compared fairly.' },
      { slug: 'family-recipe-book', how: 'At the Extend level, rescales a recipe and finds what does not scale neatly, like one egg.' },
    ],
  },
  {
    id: 'measuring',
    subject: 'math',
    label: 'Measuring',
    aliases: ['measure', 'measuring', 'measurement', 'ruler', 'centimetres', 'centimeters', 'inches', 'grams', 'weight', 'length', 'metric', 'units'],
    matches: [
      { slug: 'mend-it-make-it', how: 'Measures a hole and cuts a patch 2 cm bigger on every side.' },
      { slug: 'garden-plot-planner', how: 'Measures the growing space, then spaces every plant.' },
      { slug: 'bread-lab', how: 'Weighs in grams and measures how high the dough rises every 20 minutes.' },
      { slug: 'grow-it-eat-it', how: 'Measures the tallest sprout every week and writes it down.' },
      { slug: 'time-capsule', how: 'Measures their height, arm span and shoe size, and cuts a paper strip exactly as tall as they are.' },
    ],
  },
  {
    id: 'area',
    subject: 'math',
    label: 'Area and scale drawing',
    aliases: ['area', 'perimeter', 'scale drawing', 'square feet', 'square metres', 'square meters'],
    matches: [
      { slug: 'backyard-campout-planner', how: 'Adds up the area of every zone, then draws a bird\'s-eye plan to see if it really works.' },
      { slug: 'garden-plot-planner', how: 'Measures length and width and works out the area for planting.' },
      { slug: 'invent-a-sport', how: 'At the Extend level, measures the playing field and draws it to scale, 1 square for 1 metre.' },
    ],
  },
  {
    id: 'shapes',
    subject: 'math',
    label: 'Shapes, symmetry and patterns',
    aliases: ['shape', 'shapes', 'symmetry', 'pattern', 'patterns', 'triangles', '2d shapes'],
    matches: [
      { slug: 'land-art-challenges', how: 'Builds designs with mirror symmetry out of leaves, sticks and stones.' },
      { slug: 'nature-walk-task-cards', how: 'Hunts for symmetry, triangles, and the same shape in different sizes.' },
      { slug: 'nature-crafts', how: 'Prints repeating patterns like ABAB and ABCABC with things found outside.' },
    ],
  },
  {
    id: 'time',
    subject: 'math',
    label: 'Time and schedules',
    aliases: ['time', 'telling time', 'clock', 'clocks', 'elapsed time', 'minutes', 'hours'],
    matches: [
      { slug: 'party-planner-math', how: 'Counts back from when the guests arrive to find when to start setting up.' },
      { slug: 'travel-day', how: 'Builds a timeline for a real day out, with ten minutes between stops.' },
      { slug: 'community-tour-guide', how: 'Times every stop and the walking between, then trims the tour to fit.' },
      { slug: 'road-trip-calculator', how: 'Works back from the arrival time, with stops and lunch, to find when to leave.' },
      { slug: 'backyard-campout-planner', how: 'Counts the hours of dark from sunset to sunrise. At the Develop level, writes an hour-by-hour plan.' },
    ],
  },
  {
    id: 'money',
    subject: 'math',
    label: 'Money',
    aliases: ['money', 'coins', 'making change', 'budget', 'budgeting', 'financial literacy', 'prices'],
    matches: [
      { slug: 'snack-mission', how: 'Takes a real $20 into a real store and makes it stretch.' },
      { slug: 'garage-sale-math', how: 'Prices, sells, makes change and finds the real profit.' },
      { slug: 'farmers-market-challenge', how: 'Compares prices from stall to stall, then handles every purchase.' },
      { slug: 'budget-challenge', how: 'Plans a day out inside a real budget, with a list of what goes first.' },
      { slug: 'smart-shopper', how: 'Finds the true cost of something they want, hidden costs included.' },
    ],
  },
  {
    id: 'graphs',
    subject: 'math',
    label: 'Graphs and averages',
    aliases: ['graph', 'graphs', 'graphing', 'chart', 'charts', 'data', 'average', 'averages', 'mean', 'median', 'statistics', 'range'],
    matches: [
      { slug: 'sports-stats-lab', how: 'Finds the average and the range, then checks if one odd game is pulling it.' },
      { slug: 'nature-data-tracker', how: 'Charts real numbers from outside, finds the trend and predicts what is next.' },
      { slug: 'training-plan', how: 'Graphs day 1, day 15 and day 30 to see how far they came.' },
      { slug: 'bread-lab', how: 'At the Develop level, draws a line graph of the dough rising.' },
      { slug: 'savings-goal-tracker', how: 'Charts the money saved against the goal. At the Develop level, draws it as a line chart.' },
    ],
  },

  // ------------------------------------------------- reading and writing
  {
    id: 'stories',
    subject: 'language',
    label: 'Writing stories',
    aliases: ['story', 'stories', 'narrative', 'narratives', 'creative writing', 'characters', 'dialogue', 'plot'],
    matches: [
      { slug: 'adventure-story-map', how: 'Writes an adventure that happens in a real place they know, with a map.' },
      { slug: 'two-minute-story', how: 'Gives a true story a hook, a turn and a point, and cuts the boring parts.' },
      { slug: 'mini-movie', how: 'Invents the characters and storyboards the story shot by shot.' },
      { slug: 'family-history-detective', how: "Turns a grandparent's memory into a story with a beginning, a turn and an end." },
      { slug: 'imaginary-world', how: 'Invents a legend that explains something in a world they made up, then tells, writes or draws it.' },
    ],
  },
  {
    id: 'persuasive',
    subject: 'language',
    label: 'Opinion and persuasive writing',
    aliases: ['persuasive', 'persuasive writing', 'persuade', 'opinion', 'opinions', 'argument', 'argumentative', 'debate', 'essay', 'essays'],
    matches: [
      { slug: 'my-review-column', how: 'Writes reviews with reasons good enough to help someone choose.' },
      { slug: 'family-debate-night', how: 'Builds a case with an opening, points in order and a closing, then argues it.' },
      { slug: 'shark-tank-pitch', how: 'Writes a one-minute pitch to win real backing from the family.' },
      { slug: 'market-stall-pitch', how: 'Writes a short pitch and finds out if it makes real people buy.' },
      { slug: 'smart-shopper', how: 'Writes a recommendation backed by the reasons and the true cost.' },
    ],
  },
  {
    id: 'instructions',
    subject: 'language',
    label: 'Writing instructions',
    aliases: ['instructions', 'how to', 'how-to', 'procedural', 'procedure', 'directions', 'steps', 'sequencing'],
    matches: [
      { slug: 'directions-challenge', how: 'Writes directions, then watches you follow them word for word.' },
      { slug: 'family-recipe-book', how: 'Writes recipe cards clear enough for a stranger to cook from.' },
      { slug: 'teach-it-to-learn-it', how: 'Breaks a skill into steps so someone else can learn it.' },
      { slug: 'board-game-studio', how: 'Writes 5 rules, then sees if players can follow them.' },
      { slug: 'invent-a-sport', how: 'Writes a rulebook for a sport nobody has played before.' },
    ],
  },
  {
    id: 'reports',
    subject: 'language',
    label: 'Reports and facts',
    aliases: ['report', 'reports', 'informational', 'informative', 'nonfiction', 'non-fiction', 'expository', 'research', 'article', 'articles'],
    matches: [
      { slug: 'mini-magazine-creator', how: 'Researches facts and writes real articles, tips and how-tos.' },
      { slug: 'neighbourhood-interview', how: 'Interviews someone in the community and writes their profile.' },
      { slug: 'build-a-museum', how: 'Researches a topic and writes short, clear labels for every exhibit.' },
      { slug: 'people-scientist', how: 'Runs a kind experiment and writes up what happened.' },
      { slug: 'decomposition-detective', how: 'Keeps dated notes and reports what broke down, and why.' },
    ],
  },
  {
    id: 'descriptive',
    subject: 'language',
    label: 'Descriptive writing',
    aliases: ['descriptive', 'describe', 'describing', 'description', 'descriptions', 'adjectives', 'similes', 'simile', 'metaphors', 'vocabulary'],
    matches: [
      { slug: 'trail-guide-creator', how: 'Describes each stop with all the senses so a stranger can find it.' },
      { slug: 'nature-journal-walks', how: 'Describes the texture, smell and colour of what they draw, and what it reminds them of.' },
      { slug: 'nature-walk-task-cards', how: 'Swaps "cool" and "big" for a size, a texture, a shape and a comparison.' },
      { slug: 'outdoor-learning-missions', how: 'Uses precise words to describe what they find on each mission.' },
    ],
  },
  {
    id: 'editing',
    subject: 'language',
    label: 'Editing and revising',
    aliases: ['edit', 'editing', 'revise', 'revising', 'revision', 'proofreading', 'second draft', 'drafts'],
    matches: [
      { slug: 'write-like-a-pro', how: 'Rereads each piece as the person getting it, then improves it before sending.' },
      { slug: 'directions-challenge', how: 'Finds the exact words that sent you the wrong way and fixes them.' },
      { slug: 'mini-magazine-creator', how: 'Reads the whole issue like a first-time reader and fixes it, spelling included.' },
      { slug: 'trail-guide-creator', how: 'Watches someone follow the guide, then fixes what confused them.' },
    ],
  },
  {
    id: 'reading',
    subject: 'language',
    label: 'Reading closely',
    aliases: ['reading comprehension', 'comprehension', 'inference', 'inferring', 'close reading', 'evidence', 'reading'],
    matches: [
      { slug: 'build-the-book', how: 'Builds a setting using only what the words say, then checks it line by line.' },
      { slug: 'media-info-check', how: 'Works out who made a post, and why, before believing it.' },
      { slug: 'hallucination-detective', how: 'Compares AI answers line by line and checks them against real sources.' },
    ],
  },
  {
    id: 'speaking',
    subject: 'language',
    label: 'Speaking and reading aloud',
    aliases: ['speaking', 'public speaking', 'presenting', 'presentation', 'presentations', 'fluency', 'reading aloud', 'read aloud', 'expression', 'oral'],
    matches: [
      { slug: 'radio-drama-studio', how: 'Marks a script for pauses and feeling, then records it until every word is clear.' },
      { slug: 'two-minute-story', how: 'Tells a true story to the family with pace, pauses and eye contact.' },
      { slug: 'family-debate-night', how: 'Presents a case out loud, on a timer, and answers the other side.' },
      { slug: 'teach-it-to-learn-it', how: 'Explains a skill out loud and finds new words when someone gets stuck.' },
      { slug: 'community-tour-guide', how: 'Leads a real tour with a welcome, a story at each stop and a closing.' },
    ],
  },
];

export function conceptById(id: string | null | undefined): Concept | null {
  return CONCEPTS.find((c) => c.id === id) ?? null;
}

/** Best concept for something a parent typed, or null when nothing fits. */
export function findConcept(text: string): Concept | null {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9-]+/g, ' ').trim()} `;
  if (!t.trim()) return null;
  let best: Concept | null = null;
  let len = 0;
  for (const c of CONCEPTS) {
    for (const a of [c.label.toLowerCase(), ...c.aliases]) {
      // Whole words only, and the longest alias wins ("elapsed time" over "time").
      if (a.length > len && t.includes(` ${a} `)) {
        best = c;
        len = a.length;
      }
    }
  }
  return best;
}

export interface LearningPick {
  activity: PlanActivity;
  how: string;
  doneBefore: boolean;
}

/** Guides for a concept that fit any of these ages, new ones first. */
export function matchConcept(
  concept: Concept,
  activities: PlanActivity[],
  ages: number[],
  opts: { onPlan: Set<string>; done: Set<string> },
): LearningPick[] {
  const bySlug = new Map(activities.map((a) => [a.slug, a]));
  const picks: LearningPick[] = [];
  for (const m of concept.matches) {
    const activity = bySlug.get(m.slug);
    if (!activity || opts.onPlan.has(m.slug)) continue;
    if (ages.length && !ages.some((n) => n >= activity.ageMin && n <= activity.ageMax)) continue;
    picks.push({ activity, how: m.how, doneBefore: opts.done.has(m.slug) });
  }
  return [...picks.filter((p) => !p.doneBefore), ...picks.filter((p) => p.doneBefore)];
}

// ---- what each kid is working on, plus how the option gets used ----------
// Synced with the rest of the member's state (lib/account-sync.ts). Read the
// totals with `npx tsx scripts/learning-match-stats.ts`.

const STORAGE_KEY = 'al_learning_match_v1';

export interface LearningMatchStore {
  /** Kid id -> the concept picked last. */
  byKid: Record<string, { concept: string; at: string }>;
  /** Each time a concept was opened, or a guide added from it (slug set). */
  uses: { concept: string; at: string; slug?: string }[];
  /** Typed requests nothing matched. */
  asks: { text: string; at: string }[];
}

export function loadLearning(): LearningMatchStore {
  const empty: LearningMatchStore = { byKid: {}, uses: [], asks: [] };
  if (typeof window === 'undefined') return empty;
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return empty;
  }
}

function save(s: LearningMatchStore) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...s, uses: s.uses.slice(-100), asks: s.asks.slice(-30) }),
    );
    notifyLocalChanged();
  } catch {
    /* ignore quota errors */
  }
}

export function recordConcept(concept: string, kidIds: string[]) {
  const s = loadLearning();
  const at = new Date().toISOString();
  const byKid = { ...s.byKid };
  for (const id of kidIds) byKid[id] = { concept, at };
  save({ ...s, byKid, uses: [...s.uses, { concept, at }] });
}

export function recordConceptAdd(concept: string, slug: string) {
  const s = loadLearning();
  save({ ...s, uses: [...s.uses, { concept, slug, at: new Date().toISOString() }] });
}

export function recordAsk(text: string) {
  const t = text.trim().slice(0, 120);
  if (!t) return;
  const s = loadLearning();
  save({ ...s, asks: [...s.asks, { text: t, at: new Date().toISOString() }] });
}
