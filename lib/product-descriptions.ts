/**
 * Structured product descriptions for the TPT-style product detail page.
 * Each product has an opening paragraph, "What's Included" bullets, and skill tags.
 * Shared constants provide template sections used across all products.
 */

// ─── Per-product description data ────────────────────────────────────

export interface ProductDescription {
  /** Opening paragraph: what this is and who it's for */
  opening: string;
  /** Checkmark bullet items specific to this product */
  whatsIncluded: string[];
  /** Subject/skill tags displayed as pills */
  skillTags: string[];
  /**
   * Hand-tuned title and meta for products where the generated template is
   * costing clicks. Only set this when GSC shows a real reason: the template
   * title truncating, the description repeating the title, or the snippet
   * speaking to the wrong searcher. Everything else keeps the template.
   */
  seo?: { title: string; description: string };
  /**
   * Parent questions answered on the page and shipped as FAQPage schema.
   * Only written for activities that already rank on page one and need the
   * extra depth to earn the click (see the Sept 2026 audit).
   */
  faqs?: { question: string; answer: string }[];
  /**
   * The academics and life skills this specific activity actually carries.
   * This is the only substantial block on the page that is unique per product,
   * so it is what makes a product page worth indexing on its own rather than
   * reading as a near-duplicate of the other 133. Optional: pages without it
   * render exactly as before.
   */
  insideTheLearning?: {
    /** 2-3 sentences: the real task first, then the school subjects inside it */
    lead: string;
    /** Each skill tied to the specific moment in the activity where it happens */
    skills: { skill: string; where: string }[];
  };
  /** Product format label */
  format: 'Activity Guide' | 'Project Guide' | 'Card Guide' | 'Parent Guide' | 'Bundle';
}

// ─── Shared template sections ────────────────────────────────────────

/** What every activity/project guide includes (shared across all products) */
export const SHARED_ACTIVITY_STRUCTURE = [
  'What this activity builds: clear learning focus',
  'Materials needed (minimal or none)',
  'Before you start: parent-friendly guidance',
  'Step-by-step instructions to follow along',
  '3 flexible levels: Explore / Develop / Extend',
  'Support tips and conversation starters',
];

/** Selling points shared across all products */
export const SHARED_WHY_FAMILIES_LOVE_IT = [
  'Low prep. Open and follow along on any device',
  'Reusable year after year, with a different experience every time',
  'Works for one child or five, multi-age friendly',
  'Curiosity-driven, not curriculum-driven',
  'Flexible: use one activity a day or one a week',
  'Real-world skills through real-world experiences',
];

/** Why parents love the Skills Map (parent guide format only) */
export const SHARED_WHY_PARENTS_LOVE_IT = [
  'A clear roadmap so you stop second-guessing your learning plan',
  'Use it as a menu, not a checklist. No rush, no pressure',
  'Designed to grow with your child, from age 6 into the teens',
  'Honest, plain-language guidance, no academic jargon',
  'Built around real life: kitchens, parks, conversations, not desks',
  'The lens behind every guide and activity in the library',
];

/** Category-specific "Best For" audiences */
export const SHARED_BEST_FOR: Record<string, string[]> = {
  default: [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families who want meaningful, low-prep activities',
  ],
  'outdoor-learning': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Outdoor classrooms & nature programs',
  ],
  'creativity-maker': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Kids who love building, designing & creating',
  ],
  'ai-literacy': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families raising tech-savvy, critical thinkers',
  ],
  'real-world-math': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Practical maths & financial literacy',
  ],
  'communication-writing': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families who value practical communication skills',
  ],
  'entrepreneurship': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families raising future founders & problem-solvers',
  ],
  'planning-problem-solving': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families who value independent thinking',
  ],
  'start-here': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families new to real-world learning',
  ],
  'emotional-social-skills': [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families raising emotionally aware, resilient kids',
  ],
  bundle: [
    'Homeschool families',
    'Worldschool families',
    'After-school, weekends & summer break',
    'Families who want a complete resource library',
    'Parents looking for the best value',
  ],
};

// ─── Per-product descriptions ────────────────────────────────────────

export const productDescriptions: Record<string, ProductDescription> = {
  // ═══════════════════════════════════════════════════════════════════
  // SEASONAL / NATURE PACKS
  // ═══════════════════════════════════════════════════════════════════
  'spring-outdoor-pack': {
    opening:
      'Bring learning outside this spring, without prep, printables, or special supplies. 20 nature-based outdoor activities for families who want meaningful seasonal learning that feels calm, flexible, and doable. Spring offers endless learning moments: buds opening, puddles changing, birds returning, insects appearing.',
    whatsIncluded: [
      '20 spring-themed outdoor activities across 4 subjects',
      'Language Arts (5): descriptive writing, discussion prompts, how-to writing',
      'Maths (5): measurement, estimating, patterns, geometry, problem-solving',
      'Science (5): spring ecosystems, plant growth, water movement, birdsong',
      'Physical Education (5): no-equipment outdoor movement games',
    ],
    skillTags: ['Science', 'Maths', 'Writing', 'Observation', 'Nature', 'PE'],
    insideTheLearning: {
      lead:
        'Twenty spring activities that cover four school subjects outdoors. Measuring plant growth is geometry and estimation. Writing about what changed is descriptive writing. Watching water move and birds return is science. Nothing here looks like a lesson, and all of it is one.',
      skills: [
        { skill: 'Writing', where: 'Descriptive writing, how-to writing and discussion prompts, all about things they just watched happen' },
        { skill: 'Maths', where: 'Measurement, estimation, patterns, geometry and problem-solving using what is outside' },
        { skill: 'Science', where: 'Spring ecosystems, plant growth, water movement and birdsong observed first-hand' },
        { skill: 'Observation', where: 'Noticing seasonal change closely enough to write and measure it' },
        { skill: 'Nature', where: 'Real time outdoors as the setting rather than the topic' },
        { skill: 'PE', where: 'Five no-equipment movement games that need nothing but a garden or a park' },
      ],
    },
    format: 'Activity Guide',
  },
  'summer-outdoor-pack': {
    opening:
      '20 summer activities for families who learn on the move. Water experiments, shadow tracking, outdoor cooking, beach science, and more. Designed for long sunny days when kids have energy to burn and curiosity to feed, whether you\'re at home, at the beach, or travelling.',
    whatsIncluded: [
      '20 summer-themed outdoor activities across 4 subjects',
      'Language Arts (5): storytelling, nature poetry, observation writing',
      'Maths (5): shadow maths, water measurement, nature patterns',
      'Science (5): sun experiments, water science, insect observation',
      'Physical Education (5): summer movement games and water challenges',
    ],
    skillTags: ['Science', 'Maths', 'Writing', 'Water Science', 'Nature', 'PE'],
    insideTheLearning: {
      lead:
        'Twenty summer activities carrying four subjects. Shadow maths is geometry you can only do when the sun is out. Water measurement is volume with buckets. Insect observation is real biology. The season does the motivating and the subjects come along.',
      skills: [
        { skill: 'Writing', where: 'Storytelling, nature poetry and observation writing drawn from what is in front of them' },
        { skill: 'Maths', where: 'Shadow maths, water measurement and finding the patterns in natural things' },
        { skill: 'Science', where: 'Sun experiments, water science and insect observation done outside' },
        { skill: 'Water Science', where: 'Volume, flow and buoyancy explored with actual water' },
        { skill: 'Nature', where: 'Summer used as the classroom rather than the break from one' },
        { skill: 'PE', where: 'Five movement games and water challenges that need no equipment' },
      ],
    },
    format: 'Activity Guide',
  },
  'fall-outdoor-pack': {
    opening:
      '20 autumn activities that use the changing season to build observation and creative skills. Leaf collecting, weather tracking, nature journaling, harvest maths, and more. Perfect for families who want to make the most of fall\'s rich sensory environment.',
    whatsIncluded: [
      '20 fall-themed outdoor activities across 4 subjects',
      'Language Arts (5): seasonal storytelling, descriptive writing, leaf poetry',
      'Maths (5): harvest maths, leaf sorting, measurement, estimation',
      'Science (5): decomposition, weather patterns, migration, seasonal change',
      'Physical Education (5): fall movement games and nature challenges',
    ],
    skillTags: ['Science', 'Maths', 'Writing', 'Observation', 'Nature', 'PE'],
    insideTheLearning: {
      lead:
        'Twenty autumn activities across four subjects. Sorting leaves is classification and estimation. Watching things break down is decomposition science. Writing about the change is descriptive work with a subject they can hold in their hand.',
      skills: [
        { skill: 'Writing', where: 'Seasonal storytelling, descriptive writing and leaf poetry' },
        { skill: 'Maths', where: 'Harvest maths, sorting, measurement and estimation using what has fallen' },
        { skill: 'Science', where: 'Decomposition, weather patterns, migration and seasonal change' },
        { skill: 'Observation', where: 'Tracking what changes week to week and recording it' },
        { skill: 'Nature', where: 'Autumn as the material, not the backdrop' },
        { skill: 'PE', where: 'Five movement games and nature challenges for colder days' },
      ],
    },
    format: 'Activity Guide',
  },
  'winter-outdoor-pack': {
    opening:
      '20 winter activities for cosy indoor days and cold outdoor adventures. Ice experiments, star-gazing, shadow play, winter bird feeding, and fireside storytelling. Designed for families who want to keep learning alive even when it\'s cold outside.',
    whatsIncluded: [
      '20 winter-themed activities (indoor and outdoor)',
      'Language Arts (5): fireside storytelling, winter journaling, creative writing',
      'Maths (5): temperature tracking, ice measurement, star patterns',
      'Science (5): ice experiments, winter ecology, constellation observation',
      'Physical Education (5): winter movement games and challenges',
    ],
    skillTags: ['Science', 'Maths', 'Writing', 'Astronomy', 'Nature', 'PE'],
    insideTheLearning: {
      lead:
        'Twenty winter activities, indoor and out. Temperature tracking is data over time. Ice experiments are physical science with the best possible material. Star patterns are astronomy you can only do when the nights are long enough.',
      skills: [
        { skill: 'Writing', where: 'Fireside storytelling, winter journaling and creative writing' },
        { skill: 'Maths', where: 'Temperature tracking, ice measurement and mapping star patterns' },
        { skill: 'Science', where: 'Ice experiments, winter ecology and constellation observation' },
        { skill: 'Astronomy', where: 'Real constellation work, using the one season that gives them dark evenings' },
        { skill: 'Nature', where: 'Winter treated as a season to use rather than wait out' },
        { skill: 'PE', where: 'Five movement games and challenges built for cold weather' },
      ],
    },
    format: 'Activity Guide',
  },
  'nature-journal-walks': {
    opening:
      'A guided nature journal that helps kids slow down, observe, and connect with the outdoors. Packed with prompts for sketching, writing, and recording what they see, hear, and wonder about. Works in any season, any landscape, any weather.',
    whatsIncluded: [
      '36 illustrated journal prompt cards, by season',
      'A full journal: one page for every prompt, ready to print or copy into any notebook',
      'Draw first, write second: sound maps, trees, snowflakes, buds',
      'Seasonal variations that work year-round',
      'Reusable format: use again and again across seasons',
    ],
    skillTags: ['Observation', 'Journaling', 'Science', 'Art', 'Writing'],
    insideTheLearning: {
      lead:
        'A nature journal your child fills in outdoors, in whatever order suits. Sketching what they see, writing what they notice, following clouds and textures and sounds. Gentle and flexible by design, so it survives contact with a real week.',
      skills: [
        { skill: 'Observation', where: 'Focused prompts on light, textures and sounds rather than look at nature' },
        { skill: 'Journaling', where: 'Building the habit of recording outdoors, page by page, over time' },
        { skill: 'Writing', where: 'Descriptive writing about something directly in front of them' },
        { skill: 'Art', where: 'Sketching and drawing closely enough to actually see the thing' },
        { skill: 'Science', where: 'Recording observations in a form they can compare later' },
      ],
    },
    format: 'Activity Guide',
  },
  'nature-walk-task-cards': {
    opening:
      '66 read-aloud task cards that turn any walk into a focused nature exploration. Each card gives kids a specific mission: find three different greens, stay still for 15 seconds and watch what changes, look for evidence that something ate something. Perfect for parents who want a simple, low-prep way to make walks more engaging.',
    whatsIncluded: [
      '66 read-aloud cards in 7 themes, each with a Deeper question',
      'Each card asks for one specific find, then a Deeper why',
      'Works in parks, backyards, trails, beaches, or neighbourhoods',
      'Read aloud by you, or handed to an older kid to lead a younger sibling',
      'Reusable across seasons, with different results every time',
    ],
    skillTags: ['Observation', 'Nature', 'Sensory Learning', 'Science'],
    insideTheLearning: {
      lead:
        'Sixty-six cards you read out loud on a walk, and your child does the noticing. No planning and no teaching script to invent on the spot. Each card has a main prompt plus a deeper question if they want to push further.',
      skills: [
        { skill: 'Observation', where: 'Prompts that make them find detail they would have walked straight past' },
        { skill: 'Nature', where: 'Works on a hike, at a beach, in a park or in the back garden' },
        { skill: 'Sensory Learning', where: 'Each card aims at a specific sense rather than general looking' },
        { skill: 'Science', where: 'The deeper questions push from what do you see to why is it like that' },
      ],
    },
    format: 'Card Guide',
  },
  'nature-choice-boards': {
    opening:
      'Choose-your-own-adventure style nature activities. Five boards, 12 options each: observe, create, build, or investigate. Perfect for self-directed learners who want to choose what they do and how deep they go.',
    whatsIncluded: [
      '5 nature choice board activity menus',
      '12 options per board, a mix of observation, art, science, and building',
      'Self-directed format builds independence and decision-making',
      'Works outdoors in any environment',
      'Boards for ages 6 to 8 up to 10 and up',
    ],
    skillTags: ['Self-Direction', 'Nature', 'Science', 'Art', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Five boards of twelve options each, and your child picks. That is the design. Choosing what to do and committing to it is the skill being built, alongside the observation, art and science on the board itself.',
      skills: [
        { skill: 'Self-Direction', where: 'Choosing their own activity from a menu instead of being assigned one' },
        { skill: 'Decision-Making', where: 'Committing to a choice and seeing it through' },
        { skill: 'Science', where: 'Observation and investigation options built around noticing detail outdoors' },
        { skill: 'Art', where: 'Making and drawing options sitting alongside the science ones' },
        { skill: 'Nature', where: 'Works in any outdoor space, from a garden to a forest' },
      ],
    },
    format: 'Card Guide',
  },
  'outdoor-learning-missions': {
    opening:
      'Ten scavenger hunt missions that turn any walk into fieldwork. Each one has 12 things to find and 3 Extras for going deeper, from animal signs and the water cycle to rocks, plants and sounds. Kids search, tick off finds, and back each one up with a clue.',
    whatsIncluded: [
      '10 scavenger hunt missions, 12 finds each',
      '3 Extras per mission for going deeper',
      'Watercolour illustrations kids can tick off',
      'Works in backyards, parks, forests, and beaches',
      'Under an hour per mission',
    ],
    skillTags: ['Problem-Solving', 'Nature', 'Engineering', 'Observation', 'Science'],
    insideTheLearning: {
      lead:
        'Scavenger-hunt missions with a goal, 12 finds, 3 Extras and a why-it-counts for every tick. Each hunt has twelve things to find plus extras if they want to go further. No teaching background needed, which is the point of the format.',
      skills: [
        { skill: 'Observation', where: 'Noticing details, patterns and changes rather than skimming past them' },
        { skill: 'Science', where: 'Making guesses, using evidence and comparing what they found' },
        { skill: 'Problem-Solving', where: 'Working out how to complete a mission with what is actually around' },
        { skill: 'Engineering', where: 'The Nature engineering hunt: spotting how plants and rocks handle wind, water and weight' },
        { skill: 'Nature', where: 'Runs in a backyard, a park, a forest or a beach' },
      ],
    },
    format: 'Card Guide',
  },
  'outdoor-stem-challenges': {
    opening:
      '24 outdoor STEM challenges that use the natural world as a laboratory. Build a bridge from sticks. Design a windproof shelter. Make a shadow clock. Engineer a raft that carries pebbles. Each challenge is a hands-on engineering adventure using only what you find outside.',
    whatsIncluded: [
      '24 outdoor STEM challenge cards in 5 themes',
      'Engineering: bridges, shelters, boats, towers, and structures',
      'Science: measurement, forces, materials, buoyancy',
      'Found natural materials, plus an egg, a cup, a watering can and a bottle for four cards',
      'Includes testing criteria and reflection prompts',
    ],
    skillTags: ['STEM', 'Engineering', 'Science', 'Problem-Solving', 'Nature'],
    insideTheLearning: {
      lead:
        'Twenty-four build-and-test challenges outdoors, using sticks, rocks and whatever else is on the ground. Plan, build, test, improve. Change one thing and test again, which is exactly how engineers work and nothing like how building usually gets taught.',
      skills: [
        { skill: 'STEM', where: 'The full engineering loop: plan, build, test, then change one thing and retest' },
        { skill: 'Engineering', where: 'Bridges, shelters, boats, towers and structures that have to actually stand up' },
        { skill: 'Science', where: 'Measurement, forces, materials and buoyancy learned by testing them' },
        { skill: 'Problem-Solving', where: 'Working out why the first design failed and fixing that specific thing' },
        { skill: 'Nature', where: 'Built mostly from fallen natural materials, then taken apart afterwards, then taken apart afterwards' },
      ],
    },
    format: 'Card Guide',
  },
  'outdoor-stem-challenges-volume-2': {
    opening:
      '24 brand-new outdoor STEM challenges, the sequel to Outdoor STEM Challenge Cards. Twist real rope from grass. Tune a launcher until it hits the target three times straight. Move water uphill. Weigh things on a balance scale made from a stick and string. Five themes of challenges, from easier to harder, all built from what you find outside and around the house.',
    whatsIncluded: [
      '24 new outdoor STEM challenge cards',
      'Five themes, from rope-making to levers',
      'A Deeper extension on every card',
      'Found and household materials only',
      'Works alone or with the original deck',
    ],
    skillTags: ['STEM', 'Engineering', 'Science', 'Problem-Solving', 'Nature'],
    insideTheLearning: {
      lead:
        'Twenty-four new build-and-test challenges in five themes that go deeper than one-off builds: a child can pull one random card, or ride a whole theme from making rope to strength-testing the knots. Plan, build, test, improve, the same loop as the first deck, aimed at new physics.',
      skills: [
        { skill: 'STEM', where: 'The engineering loop across rope, launchers, water, wind, and levers' },
        { skill: 'Engineering', where: 'Pulleys, aqueducts, wind vanes, and balance scales that have to actually work' },
        { skill: 'Science', where: 'Fair testing: change one thing at a time, measure, and explain the result' },
        { skill: 'Problem-Solving', where: 'Finding the leak, the slipping knot, or the wobble, and fixing that exact thing' },
        { skill: 'Nature', where: 'Built from fallen sticks, stones, and grass, then taken apart afterwards' },
      ],
    },
    seo: {
      title: 'Outdoor STEM Challenge Cards Vol. 2: Low-Prep, Ages 6-14',
      description:
        '24 new outdoor STEM challenges: rope-making, launchers, water, wind and levers. Low-prep STEM activities for kids 6-14 using found materials.',
    },
    format: 'Card Guide',
  },
  'outdoor-movement-challenge-cards': {
    opening:
      '24 outdoor physical challenges built on personal records, streaks, and real effort. Kids time a tree sit and beat it a few seconds at a time, race their own lap time, keep a daily outside streak alive with a rain-gear backup, sample ways of moving until they find their thing, and duel a faster sibling with a handicap they tune until races finish even.',
    whatsIncluded: [
      '24 outdoor movement challenge cards',
      'Five themes, from PRs to adventures',
      'A Deeper level on every card',
      'A streak system with built-in backups',
      'No equipment. A body, a timer, outside.',
    ],
    skillTags: ['Physical Challenge', 'Healthy Habits', 'Perseverance', 'Outdoor Confidence', 'Movement'],
    insideTheLearning: {
      lead:
        'Movement here is a game played against yesterday’s self: time it, measure it, beat it. Streak cards build the daily habit, sampler cards help kids find their thing, and the adult can keep a number too. Two sets of personal records beat one.',
      skills: [
        { skill: 'Physical Challenge', where: 'Tree sits, sprint loops, long hauls, and loaded packs, measured and beaten' },
        { skill: 'Healthy Habits', where: 'A daily outside streak with a designed backup for rough days' },
        { skill: 'Perseverance', where: 'The PR mindset: today’s self versus yesterday’s number, not other kids' },
        { skill: 'Outdoor Confidence', where: 'Instinct walks, imperfect weather, and far points reached on foot' },
        { skill: 'Movement', where: 'Sampling styles, rating them, and choosing their thing' },
      ],
    },
    seo: {
      title: 'Outdoor Movement Challenge Cards for Kids Ages 6-14',
      description:
        '24 outdoor movement challenges built on personal records and streaks for kids ages 6-14: no equipment, works in any yard, park, or trail.',
    },
    format: 'Card Guide',
  },
  'land-art-challenges': {
    opening:
      '48 land art challenges that turn natural materials into beautiful, temporary art. Make a mandala from stones, build a stick-and-stone tower, sort the forest floor by colour, build a story path. Kids learn about patterns, symmetry, colour, and composition, all while spending time outside.',
    whatsIncluded: [
      '48 land art challenge cards in 4 themes',
      'Mandalas, rock towers, colour sorts, story paths, and sculptures',
      'Uses what is on the ground: stones, leaves, sticks, petals, fallen bark',
      'Teaches pattern, symmetry, colour theory, and composition',
      'Temporary art: photograph and leave no trace',
    ],
    skillTags: ['Art', 'Nature', 'Patterns', 'Creativity', 'Observation'],
    insideTheLearning: {
      lead:
        'Challenge cards for making art out of what is on the ground: mandalas, spirals, mosaics, patterns. The art is temporary by design and gets taken apart at the end, which changes how a kid thinks about making something.',
      skills: [
        { skill: 'Art', where: 'Composing with colour, shape and arrangement using only found material' },
        { skill: 'Patterns', where: 'Building symmetry, spirals and repeating structures that have to hold together' },
        { skill: 'Nature', where: 'Using only fallen leaves, sticks, stones and petals, leaving living things alone' },
        { skill: 'Observation', where: 'Sorting natural material by colour, shape and texture before anything gets made' },
        { skill: 'Creativity', where: 'Making something real from whatever happens to be there' },
      ],
    },
    format: 'Card Guide',
  },
  'nature-crafts': {
    opening:
      'Six real crafts made from found materials: a nature frame, a wind chime, texture prints, earth paint, shadow tracing and story stones. Each one hides a bit of science or storytelling, and kids learn to test and change their choices like real makers.',
    whatsIncluded: [
      '6 step-by-step craft guides using found materials',
      'Nature frame, wind chime, texture prints, earth paint, shadow tracing, story stones',
      'Each project combines collection, observation, and creation',
      'Minimal additional supplies, mostly found materials',
      'A gallery and a gift idea to finish',
    ],
    skillTags: ['Art', 'Nature', 'Crafts', 'Observation', 'Fine Motor Skills'],
    insideTheLearning: {
      lead:
        'Six crafts made from what your child gathers: a frame for looking, a wind chime tuned by testing, texture prints, paint mixed from soil, shadow tracings and story stones. Gathering first, then making, then changing one thing to make it better.',
      skills: [
        { skill: 'Art', where: 'Prints, earth paint and shadow drawings made from found materials' },
        { skill: 'Nature', where: 'Collecting the materials outdoors before anything gets made' },
        { skill: 'Observation', where: 'Choosing textures, soils and views closely enough to see the difference' },
        { skill: 'Crafts', where: 'Real technique: knots, printing with even pressure, mixing pigment' },
        { skill: 'Fine Motor Skills', where: 'Tying knots, tracing shadows and painting with a stick' },
      ],
    },
    format: 'Activity Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // CREATIVITY PROJECTS
  // ═══════════════════════════════════════════════════════════════════
  'board-game-studio': {
    opening:
      'Your child invents a board game from nothing: the theme, how you win, what happens each turn, the board and the cards. Then they write 5 rules, hand it to someone who has never seen it, watch what goes wrong and build Version 2. Design thinking, clear writing and a little maths, ending with a family game night.',
    whatsIncluded: [
      '5 steps from the first idea to a family game night',
      'Menus of game types, turn ideas and card ideas',
      'The 5 rules every game needs',
      'A playtest checklist: confused, slow, bored, lucky, argued',
      'Version 2, a box cover and a back-of-box line',
    ],
    skillTags: ['Design Thinking', 'Maths', 'Writing', 'Strategy', 'Art'],
    insideTheLearning: {
      lead:
        'Your child designs a board game from scratch, then makes other people play it. Inventing the theme is the fun part. Balancing the numbers so it is winnable but not easy, and writing rules precise enough that a stranger can follow them without asking, is the part that teaches the most.',
      skills: [
        { skill: 'Creative Thinking', where: 'Inventing a theme and the mechanics that turn it into an actual game' },
        { skill: 'Design Thinking', where: 'Playtesting with real players, taking the feedback, and rebuilding the rules' },
        { skill: 'Math', where: 'Balancing points and turns so the game is winnable but not a walkover' },
      ],
    },
    format: 'Project Guide',
  },
  'rube-goldberg-machine': {
    opening:
      'Your child builds a chain reaction that takes way too many steps to do one simple thing, like ringing a bell. They pick the ending first, build backwards with ramps, dominoes and levers, then test and fix one change at a time until every step works 3 runs in a row. A classic STEM engineering project where failure is part of the fun.',
    whatsIncluded: [
      '5 steps from picking the ending to the final demo',
      'A step menu: ramp, dominoes, lever, string pull, drop, catapult',
      'Endings that work, and ones to skip',
      'A fix list for when a step fails',
      'Quick reset tricks, plus a success rate challenge',
    ],
    skillTags: ['STEM', 'Engineering', 'Physics', 'Problem-Solving', 'Design', 'Cause & Effect'],
    seo: {
      title: 'Build a Rube Goldberg Machine: Chain Reaction Guide, 6-14',
      description:
        'The guide your family follows to build a Rube Goldberg machine: plan a chain reaction from dominoes, ramps and levers, test it, fix it, run it. Ages 6-14.',
    },
    insideTheLearning: {
      lead:
        'Your child builds a chain reaction machine out of household junk, and it will not work. Not at first, not at the tenth try. Each failure is a physics problem with a specific cause, and finding it is the entire activity.',
      skills: [
        { skill: 'Engineering', where: 'Designing a chain reaction where each step reliably triggers the next' },
        { skill: 'Science', where: 'Working with gravity, energy and friction until the physics cooperates' },
        { skill: 'Problem-Solving', where: 'Troubleshooting the step that keeps failing, then rebuilding it' },
        { skill: 'Communication', where: 'Explaining how the machine works and why each stage is there' },
      ],
    },
    format: 'Project Guide',
  },
  'survival-base': {
    opening:
      'Your child picks an imaginary expedition, maps the dangers and builds a base camp where every zone answers a danger: shelter, water, food, safety. They write the systems and a survival manual, then face a surprise scenario card and upgrade the base on the fly. Geography, engineering and creative writing in one immersive project.',
    whatsIncluded: [
      '5 steps from picking the destination to the final briefing',
      'Dangers matched to zones, so every zone has a reason',
      'Three ways to build: life-size, a model or a map',
      'Systems, a survival manual and ration maths',
      'Scenario cards to test the base, then upgrade it',
    ],
    skillTags: ['Geography', 'Engineering', 'Science', 'Design', 'Presentation'],
    insideTheLearning: {
      lead:
        'Your child designs a base that could survive somewhere hostile, real or invented. Every zone has to answer a real danger: this cold, this water supply, this terrain. Then a surprise scenario card tests it, and they upgrade on the fly.',
      skills: [
        { skill: 'Science', where: 'Designing around the dangers of a place: cold, water, storms and animals' },
        { skill: 'Planning', where: 'Laying out the base so it solves the practical problems in the right order' },
        { skill: 'Creative Thinking', where: 'Inventing a base that is genuinely theirs, built around real dangers' },
        { skill: 'Communication', where: 'Presenting the design and defending why it would work' },
      ],
    },
    format: 'Project Guide',
  },
  'imaginary-world': {
    opening:
      'Your child invents a whole world around one big idea, like a land with no night. They design the land and who lives there, build the culture and its rules, draw the map, build one corner in 3D, then tell a legend and give a tour to someone who has never been there. Writing, geography and art in one big creative project.',
    whatsIncluded: [
      '5 steps from one big idea to a guided tour',
      'Land and creatures that fit together, and why',
      'A culture with rules that have reasons',
      'A real map and one corner built in 3D',
      'A worldbuilding toolkit with 5 traveller questions',
    ],
    skillTags: ['Writing', 'Art', 'Geography', 'Worldbuilding', 'Imagination'],
    // Oct 26 2026: page one with 0 clicks on the default "Name | Category" title.
    seo: {
      title: 'Build an Imaginary World: Worldbuilding Guide, Ages 6-14',
      description:
        'The guide your family follows to build an imaginary world: draw the map, design the creatures, set the rules and write its stories. Ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child builds an entire world and it has to hold together. If the climate is like that, the food has to come from somewhere. If the geography is like that, the cities go here and not there. Invention plus consequences, which is much harder and much more interesting than invention alone.',
      skills: [
        { skill: 'Systems Thinking', where: 'Making geography, climate and ecosystem consistent with each other' },
        { skill: 'Creative Thinking', where: 'Inventing creatures, civilisations and the lore that connects them' },
        { skill: 'Storytelling', where: 'Map-making, legends, place names and a guided tour' },
      ],
    },
    format: 'Project Guide',
  },
  'creature-habitat': {
    opening:
      'Your child invents an animal that has never existed and gives every feature a survival job, borrowing tricks from real animals like the fennec fox and the poison dart frog. They sculpt the creature, build a shoebox habitat that fits its body, and make a field guide page like a scientist presenting a new species. Biology, art and engineering in one project.',
    whatsIncluded: [
      '5 steps from the first sketch to the big reveal',
      'Real animal tricks to borrow, all true',
      'Body part jobs and a habitat match guide',
      'A clay creature and a shoebox habitat',
      'A field guide checklist, like a real scientist',
    ],
    skillTags: ['Biology', 'Art', 'Engineering', 'Scientific Thinking', 'Design'],
    seo: {
      title: "Create a Creature and Build Its Habitat: Kids' Project",
      description:
        'Kids invent an animal, give every feature a survival job, then build the habitat it needs in a shoebox. A hands-on biology project for ages 6 to 14.',
    },
    faqs: [
      {
        question: 'How do kids create an animal habitat?',
        answer:
          'They start with what the animal needs to survive: food, water, shelter, a way to stay warm or cool, and a safe place to raise its young. Then they build each of those into a shoebox with paper, clay and things from outside, and explain why every piece is there.',
      },
    ],
    insideTheLearning: {
      lead:
        'Your child invents a creature and then builds the habitat that would actually keep it alive. Every design choice has to be justified biologically: this diet needs these teeth, this climate needs this adaptation. Then they build a physical model of it, which is where the spatial reasoning kicks in.',
      skills: [
        { skill: 'Science', where: 'Designing anatomy, diet, behaviour and adaptations that hold together as biology' },
        { skill: 'Problem-Solving', where: 'Working out what the creature would actually need to survive where they put it' },
        { skill: 'Engineering', where: 'Building a physical model, which needs spatial reasoning and real construction' },
        { skill: 'Communication', where: 'Documenting the creature and explaining why each choice makes sense' },
      ],
    },
    format: 'Project Guide',
  },
  'theme-park': {
    opening:
      'Your child designs a whole theme park or backyard adventure course: the theme, the star rides, the map and the prices. They plan how visitors move, build it as a model, a drawing or a life-size course, work out what a family of four would spend, then test it on a real visitor and hold a grand opening. Maths, design and business thinking in one big project.',
    whatsIncluded: [
      '5 steps from the theme to the grand opening',
      'Map flow: where the big ride goes, and why',
      'Three ways to build: tabletop, drawn or a backyard course',
      'Park maths: a family day total and wait times',
      'A park designer toolkit with an attraction mix and a map checklist',
    ],
    skillTags: ['Maths', 'Design', 'Engineering', 'Planning', 'Art'],
    insideTheLearning: {
      lead:
        'Your child designs a theme park: the rides, the layout, the visitor flow, what a family of four would spend and how long the lines are. Rides need to be safe, prices need to add up for a family, and the paths need to stop everyone bottlenecking at the entrance.',
      skills: [
        { skill: 'Spatial Thinking', where: 'Laying out the park and planning how visitors move through it' },
        { skill: 'Engineering', where: 'Designing rides that work and are safe' },
        { skill: 'Maths', where: 'Pricing a family day out and working out how long the line is' },
        { skill: 'Communication', where: 'Presenting the park and explaining the decisions behind the layout' },
      ],
    },
    format: 'Project Guide',
  },
  'mini-movie': {
    opening:
      'Your child writes, directs and produces their own show: a live play, a mini movie or a stop-motion film. They invent characters who want something, storyboard it shot by shot with wide, medium and close-up shots, build a simple set and rehearse. Then they record and edit it, or perform it live, and hold a premiere. No tech needed, though a phone works too.',
    whatsIncluded: [
      '5 steps from a one-sentence story to the premiere',
      'Characters with a want, a strength and a weakness',
      'A shot-by-shot storyboard with wide, medium and close-up shots',
      'Editing basics: trim, order, title and credits',
      'Four formats, tips for each, and no tech required',
    ],
    skillTags: ['Storytelling', 'Writing', 'Performing', 'Art', 'Collaboration'],
    insideTheLearning: {
      lead:
        'Your child makes a play, film or stop-motion, and directs it like a real crew: a storyboard, shot choices, a rehearsal, an edit and a premiere. Most of it is sequencing and problem-solving under constraint, because something always fails and the shot still has to work.',
      skills: [
        { skill: 'Storytelling', where: 'Writing the script and designing the characters that carry it' },
        { skill: 'Directing', where: 'Choosing wide, medium or close-up shots, then trimming and ordering the clips' },
        { skill: 'Problem-Solving', where: 'Solving the practical failures with what is on hand' },
        { skill: 'Public Speaking', where: 'Performing it, then presenting the finished thing to an audience' },
      ],
    },
    format: 'Project Guide',
  },
  'invent-a-sport': {
    opening:
      'Your child invents a sport that has never existed: the field, the equipment, the scoring and the rulebook. They mark out the playing area, make gear from household things, set points that match how hard each move is, then playtest, fix what feels unfair and host the first championship. Design thinking, fair play and a lot of running around.',
    whatsIncluded: [
      '5 steps from one way to win to the championship',
      'A field that starts smaller than they think',
      'Scoring that matches how hard each move is',
      'Equipment swaps from around the house',
      'Fair play checks and the 5 referee\'s questions every rulebook answers',
    ],
    skillTags: ['Design Thinking', 'Writing', 'Physical Literacy', 'Problem-Solving', 'Creativity'],
    faqs: [
      {
        question: 'What do kids actually make in this project?',
        answer:
          'A playable sport with a name, equipment built from what is in the house, a written rulebook, and a scoring system. Our kids invented Get Blocked on the trampoline: one thrower outside trying to land the ball, everyone inside blocking it. The test of done is that someone else can play it from the rulebook alone.',
      },
      {
        question: 'How long does inventing a sport take?',
        answer:
          'Plan on three to five sessions of about an hour. Design and the first build take one session, the first playtest usually breaks the rules within ten minutes, and the rewrite-and-replay loop fills the rest. Some kids keep tweaking for weeks.',
      },
      {
        question: 'What age is invent a sport for?',
        answer:
          'Ages 6 to 14. Younger kids invent simpler games with two or three rules and need help writing them down. Older kids handle scoring systems, fairness arguments, and equipment that has to be built to a measurement.',
      },
      {
        question: 'Do we need any equipment?',
        answer:
          'No. The equipment gets invented too. Balls, sticks, buckets, rope, tape, cardboard, and cushions cover almost every sport kids come up with. If something would need buying, the design gets changed instead.',
      },
      {
        question: 'How do you make up a new sport?',
        answer:
          'Start with a goal, like getting a ball into a bucket or across a line, then decide the field, the equipment and how you score. Playtest it with the family, notice what feels unfair or boring, and change one rule at a time until everyone wants to play again.',
      },
    ],
    insideTheLearning: {
      lead:
        'Your child invents a sport, builds the equipment out of what is in the house, writes the rulebook, and then makes people play it. The rules have to be testable and the game has to be fair, which is a genuinely hard design problem the first time someone exploits a loophole.',
      skills: [
        { skill: 'Design Thinking', where: 'Designing the mechanics and rules, then rebuilding them after the first real game' },
        { skill: 'Math', where: 'Measurement, scoring and the numbers that decide whether it is balanced' },
        { skill: 'Ethics', where: 'Working out what fairness means, and closing the loopholes players find' },
        { skill: 'Communication', where: 'Writing a rulebook clear enough that others can play without asking' },
      ],
    },
    // Sept 28 2026: split the how-to search off to the post. Oct 26 2026:
    // Google kept this page for the whole cluster ("create a new sport",
    // "make a sport") and the post never got a click, so this page owns it
    // and the title uses the searchers' words.
    seo: {
      title: 'Create a New Sport With Kids: Step-by-Step Guide, 6-14',
      description:
        'Make up a new sport with your kids: pick the goal, build equipment from household stuff, write the rulebook and playtest it together. Ages 6 to 14.',
    },
    format: 'Project Guide',
  },
  'kinetic-sculpture': {
    opening:
      'Your child builds art that moves: a hanging mobile, a spinner, a wobbling balance sculpture or a piece that turns in the wind. They pick the movement, build a base that holds, then balance it using the real physics of weight times distance. Then they name it and show it in a family gallery. Pure STEAM: art, engineering and physics in the same build.',
    whatsIncluded: [
      '5 steps from picking the movement to a gallery show',
      'The balance rule: heavy close to the middle, light far out',
      'Bases and spinning joints from recycling bin finds',
      'A title card and an artist statement',
      'A moving art toolkit with five movement types',
    ],
    skillTags: ['STEM', 'Physics', 'Art', 'Engineering', 'Design', 'Expression'],
    insideTheLearning: {
      lead:
        'Your child builds art that moves, which means the physics has to work before the art does. Balance, wind, gravity, rotation. It will not move right the first time or the fifth. Test, adjust, rebuild, and the sculpture at the end is proof of the iterating.',
      skills: [
        { skill: 'Engineering', where: 'Making balance, gravity, wind and rotation actually produce movement' },
        { skill: 'Art', where: 'Designing something worth looking at once it works' },
        { skill: 'Problem-Solving', where: 'Testing, adjusting and rebuilding when the mechanism refuses to cooperate' },
        { skill: 'Communication', where: 'Explaining how it works and why it was built that way' },
      ],
    },
    format: 'Project Guide',
  },
  'build-a-museum': {
    opening:
      'Your child builds a real museum at home on a topic they love. They narrow it to an angle, research and pick the 5 to 8 pieces that tell the story, put the pieces in the order that tells the story, write short labels that say what each piece is and why it matters, add a hands-on station, then open the doors with a guest book. Research, writing and design, driven by their own interests.',
    whatsIncluded: [
      '5 steps from a topic to opening day',
      'Topic to angle: turning a big subject into a museum',
      'A label formula that fits on a sticky note',
      'Interactive station ideas',
      'A visitor walk-through and a guest book',
    ],
    skillTags: ['Research', 'Writing', 'Design', 'Curation', 'Presentation'],
    // Oct 19 2026: this page outranked the post for "how to create a museum
    // exhibit" (16 impr at 22 vs 7). The post takes the how-to searcher; this
    // page speaks to the parent who wants the guide (Invent a Sport pattern).
    seo: {
      title: 'Build a Museum: Parent-Led Exhibit Project Guide, Ages 6-14',
      description:
        'The guide your family follows to build a museum: pick a topic, research it, curate objects, write labels and host an opening night. Ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child builds a real exhibit on something they already love, and opens it to actual visitors. Deciding what matters most about the topic, and what gets left out, is editorial thinking. Then they write labels that make sense to someone who knows nothing about it, which is the hardest short writing there is.',
      skills: [
        { skill: 'Research', where: 'Investigating the topic properly and finding what is genuinely worth exhibiting' },
        { skill: 'Curation', where: 'Deciding what matters most and cutting what does not earn its place'  },
        { skill: 'Writing', where: 'Labels clear, short and useful enough that a stranger understands the topic' },
        { skill: 'Design', where: 'Laying out the exhibit so a visitor moves through it in the right order' },
        { skill: 'Presentation', where: 'The grand opening, talking a real visitor through the work' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // REAL-WORLD MATH
  // ═══════════════════════════════════════════════════════════════════
  'budget-challenge': {
    opening:
      'Your child plans a day out the family will actually do, inside a real budget. They find the real prices, hold back a buffer, rank a cut list and pitch the plan to you. Then they run the money on the day, track every spend against the plan and see which line was furthest off. Real-world STEM maths with a day out at the end.',
    whatsIncluded: [
      '5 steps from picking the day to tracking it',
      'Finding real prices: websites, menus, a phone call',
      'A 10% buffer and a ranked cut list',
      'Two what-ifs to test the plan before you go',
      'A Day Out Toolkit with a day tracker',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Budgeting', 'Problem-Solving'],
    insideTheLearning: {
      lead:
        'Your child plans a day out against a real budget with prices they find themselves, builds in a buffer, then runs the money on the day. When something costs more than planned, they decide on the spot what gives, and afterwards they see how close the plan came.',
      skills: [
        { skill: 'Budgeting', where: 'Holding a whole plan inside a fixed limit when the prices are real' },
        { skill: 'Number Sense', where: 'Researching actual prices and totalling them up accurately' },
        { skill: 'Problem-Solving', where: 'Handling surprises on the day with the buffer and the cut list' },
        { skill: 'Decision-Making', where: 'Choosing what gets cut when something has to go' },
        { skill: 'Planning', where: 'A plan, a buffer and a cut list the family really follows' },
        { skill: 'Communication', where: 'Defending the trade-offs they made and explaining why' },
      ],
    },
    format: 'Project Guide',
  },
  'kitchen-math-challenge': {
    opening:
      'Your child plans one to three real meals for the family, checks what is already at home, turns the meals into a shopping list and prices it by the package. Then they shop it with their own list, help make it, and lay the receipt next to the plan. Real-world STEM maths about what one serving costs, and what the store makes you buy.',
    whatsIncluded: [
      '5 steps from checking the fridge to checking the receipt',
      'Per-serving vs per-package pricing (the bread loaf lesson)',
      'Turning meals into a shopping list for the whole family',
      'Shopping from their own list, and when a bigger size is really a deal',
      'Price Menu page for when you cannot check a flyer',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Planning', 'Life Skills'],
    insideTheLearning: {
      lead:
        'Your child plans real meals against real prices, then shops and cooks them. The surprise comes at the shopping list: one sandwich costs $2.50 on paper and $15 at the store, because you cannot buy one slice of bread. Planning around that, and the leftovers it creates, is the skill.',
      skills: [
        { skill: 'Math', where: 'Multiplying servings for the family and estimating the total before the till' },
        { skill: 'Number Sense', where: 'Comparing the price per serving with the price per package' },
        { skill: 'Budgeting', where: 'Comparing the priced list with the real receipt' },
        { skill: 'Planning', where: 'Turning a day of meals into an ingredient list without duplicates' },
        { skill: 'Problem-Solving', where: 'Swapping on the spot when the store is out, and planning the leftovers' },
      ],
    },
    format: 'Project Guide',
  },
  'smart-shopper': {
    opening:
      'Your child makes a real purchase decision, with their own money or for something the family needs. They compare two options, build their own rubric, see both in person if they can, work out cost per use and hidden costs, and spot the marketing tricks. Then they wait two weeks before buying. Real-world STEM maths and media literacy, and the habit of thinking before spending.',
    whatsIncluded: [
      '5 steps from a gut pick to a real purchase',
      'A rubric they build themselves, plus a need or want check',
      'Cost per use, hidden costs and opportunity cost',
      'A Marketing Tricks page with a 3-question check',
      'The two-week wait, and a calendar check a month later',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Critical Thinking', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child compares two things they are really about to buy and builds their own rubric to judge them. Cost per use, hidden costs, needs against wants. Then they spot the marketing aimed at them, make the call, and wait before spending, so the decision has to hold up.',
      skills: [
        { skill: 'Critical Thinking', where: 'Building a rubric and separating what they need from what they want' },
        { skill: 'Financial Literacy', where: 'Working out cost per use and the hidden costs nobody advertises' },
        { skill: 'Media Literacy', where: 'Naming the specific marketing tactics aimed at them' },
        { skill: 'Decision-Making', where: 'Making the call, waiting two weeks, then living with it' },
        { skill: 'Communication', where: 'Writing a recommendation they can actually defend' },
      ],
    },
    format: 'Project Guide',
  },

  'backyard-campout-planner': {
    opening:
      'Your child plans a real backyard campout from scratch: scouting and measuring the site, drawing a layout that fits, building the gear list and budget, working out food for everyone, and writing the schedule. Then you all camp out and compare the plan with the real night. Measurement, area, budgeting and time maths, with marshmallows at the end.',
    whatsIncluded: [
      '5 steps from scouting the site to camping out, each with your job and your kid\'s job',
      'A worked example on fitting a camp into a measured space',
      'Gear list and budget, with make-it, borrow-it or skip-it trade-offs',
      'Food quantities per camper and a schedule with buffer time',
      'Campout Numbers page: sizes, food per person, setup times and safety',
      'Three levels at every step (Explore, Develop, Extend)',
    ],
    skillTags: ['Measurement', 'Budgeting', 'Time Planning', 'Estimation', 'Organisation'],
    insideTheLearning: {
      lead:
        'Your child plans and runs a real campout in the backyard, and every part of it needs a number. Where the tent goes needs a tape measure and an area calculation. Feeding everyone needs multiplication. Getting the gear needs pricing and trade-offs against a limit. Then they actually sleep outside in the thing they planned.',
      skills: [
        { skill: 'Math', where: 'Measuring the site with a tape measure and working out the area the tent and gear need' },
        { skill: 'Number Sense', where: 'Calculating food per person and supply totals, pricing them, and trading things off to stay inside the limit' },
      ],
    },
    format: 'Project Guide',
  },
  'clothing-swap-thrift-math': {
    opening:
      'Your child audits their closet, works out cost per wear, prices their own clothes, then runs a clothing swap or shops a thrift store on a small budget. They finish by proving what secondhand saves with real percentages. Division, percentages and budgeting, used on clothes they actually wear.',
    whatsIncluded: [
      '5 steps from closet audit to new-versus-secondhand savings, each with your job and your kid\'s job',
      'A worked example on percent off and cost per wear',
      'Swap rules with a point system, or a thrift trip on a small budget',
      'Value Guide page: condition ratings, ballpark thrift prices, swap points and a quality check',
      'Three levels at every step (Explore, Develop, Extend)',
    ],
    skillTags: ['Financial Literacy', 'Budgeting', 'Value Assessment', 'Sustainability'],
    insideTheLearning: {
      lead:
        'Your child runs a clothing swap and works out what things are genuinely worth. Cost per wear is a division problem that changes how you look at a price tag. The gap between new and secondhand is a percentage. By the end, value is not the number printed on the label.',
      skills: [
        { skill: 'Number Sense', where: 'Dividing price by the number of times something gets worn to find cost per wear' },
        { skill: 'Percentages', where: 'Working out the discount between the new price and the secondhand one' },
        { skill: 'Financial Literacy', where: 'Shopping inside a limit and making the trade-offs that keep them there' },
        { skill: 'Critical Thinking', where: 'Deciding what value really means once the price tag stops being the answer' },
      ],
    },
    format: 'Project Guide',
  },
  'family-electricity-audit': {
    opening:
      'Kids hunt every device that plugs in, read the wattage labels, and work out what each one costs to run with your real electricity rate. Then they design a family saving plan, test it for a week, and calculate the real savings.',
    whatsIncluded: [
      '5 steps from the label hunt to a family test week',
      'An Energy Toolkit: typical watts, reading labels and your bill',
      'Appliance comparison and cost calculations',
      'Energy-saving plan with estimated savings',
      'A one-week family test with real savings',
    ],
    skillTags: ['STEM', 'Measurement', 'Data Analysis', 'Energy', 'Budgeting'],
    insideTheLearning: {
      lead:
        'Your child audits what your house actually spends on electricity, appliance by appliance. Watts times hours, then kilowatt-hours times the rate, and suddenly the numbers on the bill mean something. Then they rank the appliances, find where the waste is, and build a plan to cut it.',
      skills: [
        { skill: 'Number Sense', where: 'Multiplying watts by hours and kilowatt-hours by the rate, then scaling up to daily, weekly and monthly costs' },
        { skill: 'Organisation', where: 'Recording appliance data in tables, then sorting and ranking by what it costs' },
        { skill: 'Ranking', where: 'Sorting appliances by what they cost each month, biggest first' },
        { skill: 'Problem-Solving', where: 'Turning the findings into practical changes with estimated savings attached' },
      ],
    },
    format: 'Project Guide',
  },
  'farmers-market-challenge': {
    opening:
      'Your child takes a real budget to a farmers market, walks every stall before buying, compares unit prices from stall to stall, and plans a meal from what\'s in season. They talk to the growers, handle every purchase, then cook the meal with you and work out the cost per serving. Real money maths that ends with dinner.',
    whatsIncluded: [
      '5 steps from scouting the market to cooking the meal, each with your job and your kid\'s job',
      'A worked example on unit prices from two stalls',
      'Meal planning from what\'s in season and affordable',
      'Market Guide page: questions for growers, how produce is priced, a season chart and money tips',
      'Three levels at every step (Explore, Develop, Extend)',
    ],
    skillTags: ['Mental Maths', 'Budgeting', 'Estimation', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child shops a real market against a real budget, and every stall is a maths problem. Cost per kilo against cost per item. A running total in their head. Change checked before they walk away. They also have to talk to vendors, ask questions, and ask how much for half.',
      skills: [
        { skill: 'Number Sense', where: 'Running totals, calculating change, and scaling quantities on the spot' },
        { skill: 'Math', where: 'Unit pricing, working out cost per kilo, per bunch or per item to compare properly' },
        { skill: 'Financial Literacy', where: 'Staying inside a fixed budget and making the trade-offs that requires' },
        { skill: 'Pricing & Sales', where: 'Evaluating value across different vendors selling the same thing' },
        { skill: 'Planning', where: 'Choosing ingredients that work together as meals and still fit the budget' },
        { skill: 'Communication', where: 'Talking to growers, asking real questions, and asking how much for two or for half' },
      ],
    },
    format: 'Project Guide',
  },
  'garage-sale-math': {
    opening:
      'Your child runs a real garage sale, or a pretend one at home. They price their outgrown things, set a lowest price before anyone haggles, practise with tricky customers, make change and keep a sales log. Then they work out the real profit once the float goes back, and split it into spend, save and give.',
    whatsIncluded: [
      '5 steps from pricing to splitting the profit, each with your job and your kid\'s job',
      'A worked example on sales versus real profit',
      'Practice rounds with 4 tricky customers, including a haggle and a big bill',
      'Seller\'s Cheat Sheet: ballpark prices, making change and what not to sell',
      'Three levels at every step (Explore, Develop, Extend)',
    ],
    skillTags: ['Money Handling', 'Pricing', 'Percentages', 'Multiplication', 'Entrepreneurship'],
    insideTheLearning: {
      lead:
        'Your child runs an actual garage sale: prices the stock, handles the money, negotiates with customers and works out at the end whether they made anything. Profit stops being a definition when it is their own float and their own takings.',
      skills: [
        { skill: 'Pricing & Sales', where: 'Setting prices against condition, value and what the thing would really sell for, then negotiating' },
        { skill: 'Number Sense', where: 'Totalling sales, calculating change under pressure, and computing profit against cost' },
      ],
    },
    format: 'Project Guide',
  },
  'garden-plot-planner': {
    opening:
      'Your child designs and plants a real garden, from a backyard bed to a few pots. They measure the space, divide by plant spacing to see what really fits, budget the seeds, work out the soil, set harvest dates, then plant it and track the growth. Geometry, budgeting and science growing together.',
    whatsIncluded: [
      '5 steps from picking the spot to tracking the growth, each with your job and your kid\'s job',
      'A worked example on plant spacing: why the same bed fits 18 lettuces or 2 tomatoes',
      'Seed budget, soil estimate and a harvest-date calendar',
      'Garden Cheat Sheet: spacing, days to harvest, sun needs and growing on a budget',
      'Three levels at every step (Explore, Develop, Extend)',
    ],
    skillTags: ['STEM', 'Geometry', 'Measurement', 'Budgeting', 'Science', 'Planning'],
    insideTheLearning: {
      lead:
        'Your child designs a real garden plot and then plants it. Area and perimeter decide what fits. Division decides how many plants per row at the right spacing. Research decides what will survive there at all. Then they watch whether their plan was right, which takes a season.',
      skills: [
        { skill: 'Math', where: 'Measuring the space and calculating area and perimeter to see what will fit' },
        { skill: 'Number Sense', where: 'Dividing to work out plant spacing, plants per row and seed quantities, then pricing it against a limit' },
        { skill: 'Spatial Thinking', where: 'Designing a layout that gets everything into the space available' },
        { skill: 'Research', where: 'Investigating growing conditions, sun, water and season before committing' },
        { skill: 'Observation', where: 'Tracking growth against the plan and recording what actually happened' },
      ],
    },
    format: 'Project Guide',
  },
  'party-planner-math': {
    opening:
      'Your child plans a real party from start to finish on $5 per guest. They pick the guests, split the budget, work out how much food each person needs, divide it into packs and round up, then shop from their list and count back the party-day timeline. Then they host it and work out what it really cost per guest. Maths that ends with a party.',
    whatsIncluded: [
      '5 steps from the guest list to the final cost per guest',
      'Food per guest: multiply, divide into packs, round up',
      'A budget split, with decorations sorted into make, have, buy',
      'A party-day timeline counted back from the start',
      'A cheat sheet with amounts per guest and pack sizes',
    ],
    skillTags: ['Multiplication', 'Budgeting', 'Estimation', 'Planning', 'Division'],
    // Oct 19 2026: this page held "using math to make party plans" while the post sat deep.
    // Guide framing here so the post can own the how-to search.
    seo: {
      title: 'Party Planner Math: A Parent-Led Project Guide for Kids',
      description:
        'The guide your family follows to plan a real party on $5 per guest: guest list, budget split, food per guest and a timeline, all worked out by your kid.',
    },
    insideTheLearning: {
      lead:
        'Your child plans a real party, and the maths is the only way to get there. Every food gets multiplied by the guests, divided into packs and rounded up, and every dollar has to fit inside the budget per guest. Then they host it and find out what it really cost.',
      skills: [
        { skill: 'Number Sense', where: 'Multiplying per guest, dividing into packs and rounding up' },
        { skill: 'Financial Literacy', where: 'Working inside a fixed budget, comparing prices and making the trade-offs that keep it there' },
      ],
    },
    format: 'Project Guide',
  },
  'road-trip-calculator': {
    opening:
      'Your child plans a real road trip: maps the route, works out the driving time with real stops, figures out the gas from miles per gallon and the price at the pump, and budgets the whole trip. Then they ride along as navigator, log what really happens and compare it with their plan. Geography meets maths on the open road.',
    whatsIncluded: [
      '5 steps from mapping the route to comparing the plan with the real drive',
      'Driving time with real speeds and real stops',
      'Gas cost from miles per gallon and the price at the pump',
      'A full trip budget with a buffer for surprises',
      'A cheat sheet with road trip numbers and twist cards',
    ],
    skillTags: ['Geography', 'Estimation', 'Budgeting', 'Distance', 'Planning'],
    seo: {
      title: 'Road Trip Math for Kids: Plan a Real Trip Budget, Ages 8-14',
      description:
        'Road trip math for kids: real distances, fuel costs, driving times and a full trip budget, worked out by your child before you leave. Ages 8-14.',
    },
    insideTheLearning: {
      lead:
        'Your child plans a real road trip with real distances. Divide the distance by the car\'s fuel use, multiply by the price at the pump, add the stops, work out driving times, compare two routes and find out one is cheaper but three hours longer. Then build a budget that survives the whole trip.',
      skills: [
        { skill: 'Math', where: 'Reading maps and calculating distances, then multi-step maths across fuel, time and expenses' },
        { skill: 'Budgeting', where: 'Estimating the real costs, comparing options and staying inside the total' },
        { skill: 'Planning', where: 'Scheduling the stops, managing the time and planning the route end to end' },
      ],
    },
    format: 'Project Guide',
  },
  'savings-goal-tracker': {
    opening:
      'Your child picks something real they want, finds the true price and turns it into a date: the gap divided by what they can save each week. They find ways to earn more, track every deposit and the percent of the goal, and do the maths when tempted to spend, until they buy it with their own money. Financial literacy that builds real habits.',
    whatsIncluded: [
      '5 steps from picking the goal to buying it with their own money',
      'The gap and the timeline: how many weeks, rounded up',
      'Ways to earn more, with an hourly rate for each',
      'A tracker with the percent of the goal, plus the spending test',
      'A toolkit with tracker columns and milestones',
    ],
    skillTags: ['Financial Literacy', 'Goal Setting', 'Data Tracking', 'Percentages'],
    insideTheLearning: {
      lead:
        'Your child sets a real savings goal and tracks it to the end. Percentage of the way there, weekly target, how many weeks left at this rate. They graph it. And every time they want to spend, opportunity cost stops being abstract.',
      skills: [
        { skill: 'Number Sense', where: 'Running totals across deposits and withdrawals, and the change calculations underneath' },
        { skill: 'Percentages', where: 'Working out how far along they are and what share is saved' },
        { skill: 'Budgeting', where: 'Setting the weekly target, then adjusting the plan when real life interferes' },
        { skill: 'Data & Graphs', where: 'Recording the numbers over time and charting the progress' },
        { skill: 'Decision-Making', where: 'Weighing a want against the goal, and understanding what the trade costs' },
      ],
    },
    format: 'Project Guide',
  },
  'sports-stats-lab': {
    opening:
      'Your child picks a sport and a question, then collects real stats from their own play, a game they watch or a backyard shooting test. They work out averages, use percentages to compare players fairly, spot the trend and predict the next game. STEM maths through the sport they care about, where the biggest total is not always the best stat.',
    whatsIncluded: [
      '5 steps from a question to a prediction checked against the next game',
      'A backyard shooting test for kids without a team',
      'Averages, the range, and the odd game that pulls them',
      'Percentages and per-game rates for fair comparisons',
      'A stats toolkit: what to track, fair comparisons, which chart',
    ],
    skillTags: ['STEM', 'Statistics', 'Data Visualisation', 'Averages', 'Percentages', 'Analysis'],
    insideTheLearning: {
      lead:
        'Your child collects real stats from a sport they care about and does statistics with them. Averages, shooting percentages, per-game rates. They chart it, rank players fairly using the numbers, and then predict what happens next and see whether they were right.',
      skills: [
        { skill: 'Percentages', where: 'Calculating averages, shooting percentages and per-game rates' },
        { skill: 'Organisation', where: 'Recording stats in tables, sorting them, then graphing to reveal the pattern and predict from it' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // CRITICAL THINKING
  // ═══════════════════════════════════════════════════════════════════
  'media-info-check': {
    opening:
      'Your kid learns to check before they believe or share. Faced with a post, a photo or a video, they pause when it makes them feel a lot, find out who made it, look closely for signs it was edited or made by AI, search for it somewhere else and decide: real, fake or not sure yet.',
    whatsIncluded: [
      'Five steps, from pausing on a strong feeling to deciding whether to share',
      'Pause signals, Who made it, Look closely, Check elsewhere and Decide cards',
      'How to spot edited and AI-made photos and videos: hands, edges, writing, sound',
      'A worked example: the shark on a flooded highway that shows up after every hurricane',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Media Literacy', 'Critical Thinking', 'Digital Literacy', 'Observation', 'Research'],
    insideTheLearning: {
      lead:
        'Fakes are made to make you feel something fast: wow, scared, angry. Your kid learns that the feeling is the signal to slow down, then checks who made it, looks closely for edits and AI clues, searches for it somewhere else, and only shares what they would stand behind.',
      skills: [
        { skill: 'Media Literacy', where: 'Telling real posts, photos and videos from edited or AI-made ones' },
        { skill: 'Critical Thinking', where: 'Asking who made it, when and why before believing it' },
        { skill: 'Digital Literacy', where: 'Using searches, fact checks and image searches' },
        { skill: 'Observation', where: 'Spotting odd hands, shadows, writing and voices' },
        { skill: 'Research', where: 'Finding the same story in a second, independent place' },
      ],
    },
    format: 'Project Guide',
  },
  'micro-business': {
    opening:
      'Your child starts a tiny business that keeps going, not a one-day sale. They pick something neighbours will pay for again and again, ask real people first, work out the costs and set a price. Then they run it for a few weeks, keep the books and decide if it was worth their time: keep it, change it, hire help or hand it over.',
    whatsIncluded: [
      'A 5-step guide from a first idea to deciding what happens next',
      'A worked example that shows why money in is not money made',
      'Business ideas card and Ask first card',
      'Count it card and What next card',
      'Real books: money in, money out, profit per hour and what to do next',
    ],
    skillTags: ['Entrepreneurship', 'Money Math', 'Customer Research', 'Reliability', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child learns that money coming in is not the same as money made. They ask real people before they start, count every cost, keep the books for a few weeks and use their own numbers to decide what happens next.',
      skills: [
        { skill: 'Math', where: 'Working out costs, profit for one job and profit per hour' },
        { skill: 'Customer Research', where: 'Asking real people what they would pay and how often' },
        { skill: 'Planning', where: 'Scheduling jobs, supplies and paying back a loan' },
        { skill: 'Reliability', where: 'Showing up for every job and handling a customer who cancels' },
        { skill: 'Decision-Making', where: 'Using the books to keep, change, hire help or hand it over' },
      ],
    },
    format: 'Project Guide',
  },
  'problem-solver': {
    opening:
      'Your child takes something that keeps bugging them, like the water bottle they lose every week, and solves it for good. They find out why it keeps happening, get every idea out, build the simplest fix from what is around the house, test it for real and make a Version 2 that still works on a tired day.',
    whatsIncluded: [
      'A 5-step guide from what keeps bugging you to Version 2',
      'A worked example that shows why trying harder never lasts',
      'Everyday problems card and Why questions card',
      'Idea starters card and Tired-day tests card',
      'A fix built for real, from a hook to a checklist',
    ],
    skillTags: ['Problem-Solving', 'Critical Thinking', 'Creativity', 'Testing', 'Independence'],
    insideTheLearning: {
      lead:
        'Your child finds out that most fixes fail because they go after the part you can see. They keep asking why something keeps happening, build a simple fix for the real reason, and test it for a few days until it works without anyone having to remember.',
      skills: [
        { skill: 'Critical Thinking', where: 'Asking why it keeps happening until they find the real reason' },
        { skill: 'Creativity', where: 'Getting every idea out and going past the first one' },
        { skill: 'Science', where: 'Testing a fix, then changing one thing at a time' },
        { skill: 'Math', where: 'Counting and timing how often it happens before and after' },
        { skill: 'Independence', where: 'Building something that works without being reminded' },
      ],
    },
    format: 'Project Guide',
  },
  'travel-day': {
    opening:
      'Your child plans a real day out, like a theme park, a zoo, a city or a travel day. They collect a must-do from each person, put the stops in the order that wastes the least time, build a timeline with buffers and a budget, and write a Plan B for what could go wrong. Then they lead the day and compare the plan with what really happened.',
    whatsIncluded: [
      '5 steps from must-dos to leading the day',
      'Order rules that stop the day doubling back',
      'Time math with buffers, slack and a budget',
      'Plan B swaps for rain, closures and tired kids',
      'A Plan vs real table in a Day Planner Toolkit',
    ],
    skillTags: ['Planning', 'Time Management', 'Budgeting', 'Problem-Solving', 'Flexibility'],
    insideTheLearning: {
      lead:
        'Your child learns that a good day out is not the one with the most in it. It is the one in the right order, with room for things to go wrong. The same list in a different order can save an hour, and a Plan B turns a change into a decision instead of a meltdown.',
      skills: [
        { skill: 'Planning', where: 'Collecting must-dos, fixed times and prices before the day' },
        { skill: 'Critical Thinking', where: 'Finding the order that saves the most time on the map' },
        { skill: 'Math', where: 'Elapsed time, buffers, slack and adding up the costs' },
        { skill: 'Communication', where: 'Hearing what everyone wants and leading the family through the day' },
        { skill: 'Self-Management', where: 'Staying calm and switching to Plan B when something changes' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // SELF-MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════
  'time-energy-planner': {
    opening:
      'Your child finds out when they have the most to give. They list what really fills their day, give themselves a fuel number at five moments from morning to night and draw their own energy line. Then they match each job to the right time, build a plan with room in it, live it and find out what brings them back when they run out.',
    whatsIncluded: [
      'A 5-step guide from listing the day to finding your reset',
      'A worked example that shows why timing beats trying harder',
      'Where the day hides card and Fuel check card',
      'Match it card and Resets card',
      'My day plan page to fill in and keep',
    ],
    skillTags: ['Self-Awareness', 'Planning', 'Time Management', 'Self-Regulation', 'Life Skills'],
    insideTheLearning: {
      lead:
        'Your child learns that a good plan does not squeeze more in. It puts the hard things where they have the most to give and leaves room for the part of the day when they do not. They collect their own numbers, so the plan starts with how the day really feels.',
      skills: [
        { skill: 'Self-Awareness', where: 'Catching their own energy at five moments and finding the highs and the crash' },
        { skill: 'Science', where: 'Collecting real data and looking for what pushed the line up or down' },
        { skill: 'Math', where: 'Drawing a line graph and working out how long things really take' },
        { skill: 'Planning', where: 'Putting each job in the right time and leaving gaps for what runs long' },
        { skill: 'Self-Regulation', where: 'Testing resets and choosing what really brings them back' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LITERACY
  // ═══════════════════════════════════════════════════════════════════
  'community-impact': {
    opening:
      'Your child does something real for people around them. They pick a group they are part of, ask what would actually help, plan the smallest useful thing and do it themselves. Then they go back to find out if it worked, and decide how to keep it going after they leave.',
    whatsIncluded: [
      'A 5-step guide from picking your people to keeping it going',
      'A worked example that shows why asking beats guessing',
      'Who\'s around you card and Good questions card',
      'Ways to help card and Keep it going card',
      'A plan for who it helps, who says yes and how you will know it worked',
    ],
    skillTags: ['Citizenship', 'Listening', 'Planning', 'Leadership', 'Follow-Through'],
    // Guide framing (A42, restored Nov 9 2026 after the listing rewrite) so the post can own the how-to search.
    seo: {
      title: 'Community Impact Project for Kids: Parent-Led Guide, 6-14',
      description:
        'The guide your family follows to do something real for people nearby: ask what would help, do the smallest useful thing, then go back and keep it going.',
    },
    faqs: [
      {
        question: 'What is a community impact project for kids?',
        answer:
          'It\'s a project where your kid finds one small problem near home, asks the people it affects what would really help, and does the smallest useful thing about it. Then they go back to check it worked and keep it going.',
      },
    ],
    insideTheLearning: {
      lead:
        'Your child finds out that helping starts with asking. They talk to real people, do something small and useful with their own hands, then go back to see if it made a difference and who could keep it going.',
      skills: [
        { skill: 'Citizenship', where: 'Noticing who could use a hand and choosing to do something about it' },
        { skill: 'Communication', where: 'Asking real people what would help and writing to them afterwards' },
        { skill: 'Planning', where: 'Working out the smallest useful thing and who has to say yes' },
        { skill: 'Math', where: 'Counting and timing what changed from before to after' },
        { skill: 'Follow-Through', where: 'Going back to check and deciding how to keep it going' },
      ],
    },
    format: 'Project Guide',
  },
  'write-like-a-pro': {
    opening:
      'Your kid takes one piece of real family news and writes it three ways for three real readers: a letter for a grandparent, a quick bulletin for the family group chat, and a how-to or story for a younger cousin. They read each one aloud as that reader would hear it, revise, send all three for real and check whether each reader did what they hoped.',
    whatsIncluded: [
      'Five steps, from picking the news to checking the replies',
      'Reader check, Letter, Bulletin, How-to, Story and Did it land? cards',
      'A worked example: one new puppy, written for Grandpa, the family chat and a 5-year-old cousin',
      'Real sending: a letter in the mail, a bulletin in the family chat',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Writing', 'Communication', 'Audience Awareness', 'Revision', 'Family Connection'],
    insideTheLearning: {
      lead:
        'The same news sounds completely different depending on who\'s reading. Pro writers start by asking what the reader needs and what they want back. Your kid answers those two questions for three real readers, writes three versions, and judges each one by the reply it actually got.',
      skills: [
        { skill: 'Audience Awareness', where: 'Choosing what each reader needs first' },
        { skill: 'Writing', where: 'One set of facts as a letter, a bulletin and a how-to or story' },
        { skill: 'Revision', where: 'Reading each version aloud as its reader, then writing Version 2' },
        { skill: 'Communication', where: 'Judging a message by what the reader did' },
        { skill: 'Family Connection', where: 'Real news, sent for real to grandparents and cousins' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // AI & DIGITAL LITERACY
  // ═══════════════════════════════════════════════════════════════════
  'ai-basics': {
    opening:
      'Your kid finds out what AI really is: a tool that predicts words from patterns, not a person and not a know-it-all. They guess, play a prediction game, test common myths at the screen, notice what happens when they talk to it like a friend and write the family AI rules together.',
    whatsIncluded: [
      'Five steps, from guessing what AI is to writing your family AI rules',
      'What do you think?, How it works, Myth or fact?, Person or tool? and Rule ideas cards',
      'The prediction game: guess the next word, the way AI does',
      'Our family AI rules, to sign and put on the fridge',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['AI Literacy', 'Critical Thinking', 'Digital Citizenship', 'Online Safety', 'Science'],
    insideTheLearning: {
      lead:
        'AI chat tools predict the next words from patterns in enormous amounts of writing. That is why they sound so human, and why they can sound sure and still be wrong. Your kid tests it for themselves, sees what it can and cannot do, and helps write the rules your family uses it by.',
      skills: [
        { skill: 'AI Literacy', where: 'Understanding AI as a tool that predicts words, not a person' },
        { skill: 'Critical Thinking', where: 'Testing common myths instead of believing them' },
        { skill: 'Digital Citizenship', where: 'Writing family rules for using AI honestly' },
        { skill: 'Online Safety', where: 'Knowing what personal information never goes into an AI' },
        { skill: 'Science', where: 'How patterns in data turn into answers' },
      ],
    },
    format: 'Project Guide',
  },
  'algorithm-awareness': {
    opening:
      'Your kid finds out why YouTube and streaming apps show them what they show. They notice their recommendations, track what they watch for a few days, run a small experiment to see the suggestions change, spot the tricks that keep them watching and choose what to watch on purpose.',
    whatsIncluded: [
      'Five steps, from noticing suggestions to watching on purpose',
      'What am I seeing?, Track it, Experiment, Keep-you-watching tricks and Take back control cards',
      'A real experiment: change what you watch, predict, then check the home page',
      'How to switch off autoplay, and set stop points for tricks you can\'t switch off',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Digital Literacy', 'Critical Thinking', 'Science', 'Data Collection', 'Self-Control'],
    insideTheLearning: {
      lead:
        'Apps like YouTube and Netflix use an algorithm that guesses what you will watch next, based on what you watched before. Its job is to keep you watching. Your kid sees it happen with a real experiment, spots the design tricks, and learns to decide what to watch before the app does.',
      skills: [
        { skill: 'Digital Literacy', where: 'Understanding how recommendation systems pick what you see' },
        { skill: 'Critical Thinking', where: 'Asking who decides what is on the home page, and why' },
        { skill: 'Science', where: 'Predicting, changing one thing and checking the result' },
        { skill: 'Data Collection', where: 'Tracking what they watch and what gets suggested after' },
        { skill: 'Self-Control', where: 'Choosing before opening the app and stopping at the limit' },
      ],
    },
    format: 'Project Guide',
  },
  'bias-fairness-lab': {
    opening:
      'Your kid finds out that AI has habits it learned from its data: who it pictures by default, which language it answers best, who it leaves out. They guess what AI will do, test it, count the results, compare languages and try to get a fairer answer.',
    whatsIncluded: [
      'Five steps, from guessing what AI will do to writing fairer prompts',
      'Test ideas, Run a fair test, Count it, Two languages and Make it fairer cards',
      'A worked example: AI pictures for a family book, and weaker answers in French',
      'Safe testing with descriptions and job titles, never real faces or names',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['AI Literacy', 'Ethics', 'Critical Thinking', 'Data Collection', 'Empathy'],
    insideTheLearning: {
      lead:
        'AI learns from huge amounts of writing and pictures made by people, so it picks up their habits: who usually gets shown as a scientist, which language gets the best answers, who gets left out. Your kid tests those habits, counts what they find and learns to ask for something fairer.',
      skills: [
        { skill: 'AI Literacy', where: 'Seeing how AI learns habits from its data' },
        { skill: 'Ethics', where: 'Asking who gets shown and who gets left out' },
        { skill: 'Critical Thinking', where: 'Testing a claim like it is a computer, so it is fair' },
        { skill: 'Data Collection', where: 'Tallying results to turn a feeling into evidence' },
        { skill: 'Empathy', where: 'Noticing people the AI leaves out by default' },
      ],
    },
    format: 'Project Guide',
  },
  'build-ai-helper': {
    opening:
      'Your kid designs an AI helper for one real job, like answering questions with facts or drafting messages, and writes the rules it has to follow. Then they set it up with a grown-up, test it on real questions, fix what goes wrong and decide honestly whether it is worth using.',
    whatsIncluded: [
      'Five steps, from picking one real job to deciding if the helper is worth keeping',
      'Good jobs, Rules, Set it up, Test it and Keep, change or drop cards',
      'A worked example: a teen\'s fact-finding agent with one firm rule, no how-tos',
      'Safe setup: a grown-up\'s account, nothing private in the instructions, a person checks before anything is sent',
      'Three levels per step, from saved instructions to a small coded agent',
    ],
    skillTags: ['STEM', 'AI Literacy', 'Systems Thinking', 'Ethics', 'Writing', 'Problem-Solving'],
    // Oct 26 2026: page one with 0 clicks on the default "Name | Category" title.
    seo: {
      title: 'Build Your Own AI Helper: A Kids Project Guide, Ages 9-14',
      description:
        'The guide your family follows to design an AI helper: one real job, clear rules, a safe setup and real tests. No coding needed. Ages 9 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child designs an AI helper for a job that actually needs doing in your house. They work out what it would need to know, what it must never be given, and how to write instructions clear enough that it behaves. Then they test it, find where it falls over, and fix it.',
      skills: [
        { skill: 'Problem-Solving', where: 'Choosing a real job worth handing over, and designing something that could do it' },
        { skill: 'AI Literacy', where: 'Working out what the system would need to know and where it would fail' },
        { skill: 'Online Safety & Privacy', where: 'Deciding what information it should never be given access to' },
        { skill: 'Communication', where: 'Writing prompts precise enough that the helper does what was intended' },
        { skill: 'Reflection', where: 'Testing it, finding the gaps, and improving the design from what broke' },
      ],
    },
    format: 'Project Guide',
  },
  'create-with-ai': {
    opening:
      'Your kid makes something real with AI, like a website, a story or a poster, and stays the one in charge. They decide what it is for and who it is for, do the parts that need them, let AI help with the rest, steer it until it matches what they had in mind and are honest about what AI made.',
    whatsIncluded: [
      'Five steps, from deciding what is theirs to sharing it honestly',
      'Who does what, Brief, Ask AI for, Steer it and Credit it cards',
      'A worked example: a teen web designer who briefs, steers and writes to clients himself',
      'Clear lines: no copying real artists, no real names or photos in prompts',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['AI Literacy', 'Creativity', 'Ethics', 'Communication', 'Design Thinking'],
    insideTheLearning: {
      lead:
        'AI can make a lot, fast. What makes a project theirs is the parts only they can do: knowing who it is for, deciding what it should be, steering it until it is right and being honest about what AI made. Your kid practises all of it on a real project for a real person.',
      skills: [
        { skill: 'AI Literacy', where: 'Knowing what AI is good at and what it is not' },
        { skill: 'Creativity', where: 'Keeping the idea and the final choices their own' },
        { skill: 'Ethics', where: 'Crediting AI and never copying real artists or people' },
        { skill: 'Communication', where: 'Writing a brief and talking with the person it is for' },
        { skill: 'Design Thinking', where: 'Shaping the result around what the audience needs' },
      ],
    },
    format: 'Project Guide',
  },
  'deepfake-spotter': {
    opening:
      'Teach kids to spot manipulated images, videos, and content. Activities cover deepfake detection, image verification, "pause before sharing" habits, and how to evaluate whether what they\'re seeing is real. Media literacy for a world where seeing is no longer believing.',
    whatsIncluded: [
      'Deepfake detection techniques and practice',
      'Image and video verification methods',
      '"Pause before sharing" habit building',
      'Real vs manipulated content analysis',
      'Critical evaluation framework for visual media',
    ],
    skillTags: ['Media Literacy', 'Critical Thinking', 'AI Literacy', 'Verification'],
    insideTheLearning: {
      lead:
        'Your child learns to tell manipulated images and video from real ones, using actual verification techniques. Then comes the harder skill: noticing that a post is engineered to make them feel something, and pausing before they share it.',
      skills: [
        { skill: 'Observation', where: 'Reading an image or video for the evidence of manipulation' },
        { skill: 'Digital Citizenship', where: 'Building the habit of verifying before passing something on' },
        { skill: 'Emotional Regulation', where: 'Recognising when content is designed to provoke, and not taking the bait' },
        { skill: 'Decision-Making', where: 'Deciding what is worth sharing, and being able to say why' },
      ],
    },
    format: 'Project Guide',
  },
  'hallucination-detective': {
    opening:
      'Your kid learns that AI can sound sure and still be wrong. They ask two or three AI tools the exact same question, compare the answers, spot where they disagree or make things up, check against real sources and decide on an answer of their own they can trust.',
    whatsIncluded: [
      'Five steps, from picking a real question to deciding your own answer',
      'Good questions, Compare, Spot the bluff and Real sources cards',
      'A worked example: two AIs ranking theme park rides by motion sickness',
      'A safe setup: a grown-up\'s account, no personal details in prompts',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['AI Literacy', 'Critical Thinking', 'Research', 'Media Literacy', 'Healthy Skepticism'],
    insideTheLearning: {
      lead:
        'AI tools write answers that sound sure, even when they are guessing, and two tools can give two different answers to the same question. Your kid learns to ask more than one, compare, check the claims that matter against real sources, and end with an answer they can trust.',
      skills: [
        { skill: 'AI Literacy', where: 'Seeing why AI sounds confident even when it is wrong' },
        { skill: 'Critical Thinking', where: 'Comparing answers and spotting what only one AI claims' },
        { skill: 'Research', where: 'Checking claims against official sites, photos and videos' },
        { skill: 'Media Literacy', where: 'Spotting the signs of a bluff: too sure, too exact, made up' },
        { skill: 'Healthy Skepticism', where: 'Making how do we know a habit, not a worry' },
      ],
    },
    format: 'Project Guide',
  },
  'healthy-tech-boundaries': {
    opening:
      'Your kid turns screen rules into an experiment. They guess their daily screen time and check it against the device\'s own report, find the point where a session turns from fun to stuck, pick one rule and predict what it will change, test it for a week, then help write the family plan from what their own evidence showed.',
    whatsIncluded: [
      'Five steps, from guessing screen time to writing the plan',
      'Guess and check, Mood check, Rule menu, Test notes and Plan from evidence cards',
      'A worked example: a 1-hour guess, a 2-hour report and a 45-minute timer',
      'Our screen plan, signed by everyone, with a check-in date',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Self-Regulation', 'Digital Wellbeing', 'Data', 'Self-Awareness', 'Using Evidence'],
    insideTheLearning: {
      lead:
        'Most people, grown-ups too, guess their screen time wrong, and the moment a session turns is hard to feel from inside it. Your kid measures both, tests one rule with a prediction, and helps build a plan from the results. The rules rest on evidence everyone saw, not on \'because I said so\'.',
      skills: [
        { skill: 'Self-Regulation', where: 'Stopping when the plan says stop' },
        { skill: 'Digital Wellbeing', where: 'Mood checks that show when a session turns' },
        { skill: 'Data', where: 'Comparing guesses with the real numbers' },
        { skill: 'Self-Awareness', where: 'Knowing which kind of screen time turns sooner' },
        { skill: 'Using Evidence', where: 'Keeping only the rules that changed something' },
      ],
    },
    format: 'Project Guide',
  },
  'privacy-footprint': {
    opening:
      'Your kid finds out what information about them is online and keeps it safe. They list their accounts, map the trail they leave, sort what is private from what is okay to share, check their settings and usernames with you and make a family privacy plan for the next time something asks.',
    whatsIncluded: [
      'Five steps, from listing accounts to a family privacy plan',
      'My accounts, Footprint map, Private or okay?, Settings check and What to do cards',
      'A footprint map they draw themselves, with every account and photo around them',
      'Our privacy plan to keep by the computer: stop, don\'t type it, ask a parent',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Online Safety & Privacy', 'Digital Citizenship', 'Critical Thinking', 'Decision-Making', 'Digital Literacy'],
    insideTheLearning: {
      lead:
        'Everything you do online leaves a trail: accounts, usernames, photos, what you search. Your kid maps their own trail, sorts what stays private, checks their settings with you and practises exactly what to do the next time a game or site asks for their information.',
      skills: [
        { skill: 'Online Safety & Privacy', where: 'Knowing what never gets shared, and what to do when asked' },
        { skill: 'Digital Citizenship', where: 'Thinking about photos and information shared about others too' },
        { skill: 'Critical Thinking', where: 'Spotting okay details that add up to something private' },
        { skill: 'Decision-Making', where: 'Sorting private, ask-a-parent and fine to share' },
        { skill: 'Digital Literacy', where: 'Checking usernames, profiles and message settings' },
      ],
    },
    format: 'Project Guide',
  },
  'prompt-like-a-coach': {
    seo: {
      title: 'AI Prompting for Kids: Prompt Like a Coach, Ages 6-14',
      description:
        'AI prompting for kids 6 to 14: picture it, describe it clearly, coach one change at a time and finish a real project, like the pictures for their own book.',
    },
    opening:
      'Your kid learns to get what they actually want from AI by talking to it like a coach: a clear picture first, clear words, then one change at a time. They make something real, like the pictures for a story they wrote, and learn when to start fresh, when to rest and when good enough is good enough.',
    whatsIncluded: [
      'Five steps, from picturing it on paper to finishing a real project',
      'Picture it, Prompt parts, Coach talk, When it\'s stuck and Good enough? cards',
      'A worked example: AI pictures for a book two kids wrote together',
      'What to do when the AI gets stuck: a new chat, a rewrite or a break',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['AI Literacy', 'Writing', 'Communication', 'Creativity', 'Patience'],
    insideTheLearning: {
      lead:
        'AI follows what you say, not what you mean. Your kid learns to picture what they want first, describe it precisely, and coach the AI one change at a time, keeping what was already right. They also learn when a fresh start, a break or good enough is the smartest move.',
      skills: [
        { skill: 'AI Literacy', where: 'Seeing how AI reads, and misreads, a prompt' },
        { skill: 'Writing', where: 'Descriptions clear enough for someone else to picture' },
        { skill: 'Communication', where: 'Naming exactly what to change and what to keep' },
        { skill: 'Creativity', where: 'Planning pictures for their own story or project' },
        { skill: 'Patience', where: 'Resetting or taking a break instead of fighting the tool' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LIFE SKILLS
  // ═══════════════════════════════════════════════════════════════════
  'future-ready-skills-map': {
    opening:
      'Ever wonder if you\'re actually preparing your kid for real life, or just keeping them busy? This map answers it. Twelve skill areas, from reading and real-world math to critical thinking, AI, and emotional intelligence, laid out by age so you can see what matters now and what comes next. Not a curriculum. A clear picture, with hands-on ideas for every area.',
    whatsIncluded: [
      'The whole map on one page: all 12 skill areas, side by side for ages 6 to 11 and 11 to 14+',
      '24 skill pages: what to develop, what progress looks like (with checkboxes), and 4 to 6 hands-on ideas each',
      'A "Real talk" note from a former teacher in every area',
      'A sample week for each age band, showing how it all fits into ordinary days',
      'A "Your first 10 minutes" start page and a clickable table of contents',
      'Phone, color print, and black & white versions, yours to keep',
    ],
    skillTags: ['Parent guide', 'Ages 6 to 14+', '12 skill areas', 'Life Skills', 'Critical Thinking'],
    insideTheLearning: {
      lead:
        'It\'s for parents who want the big picture without a curriculum: you read your kid\'s column, circle two or three areas, and pick one idea for this week. It\'s not a lesson plan or a stack of worksheets, and it\'s not something your kid works through alone. It\'s a map for you, so the learning you do together has a direction.',
      skills: [
        { skill: 'Know what matters now', where: 'One page shows every area for your kid\'s age, so you stop guessing' },
        { skill: 'See progress', where: 'Simple checkboxes for what your kid already does, not a list to feel behind on' },
        { skill: 'Ideas that fit real life', where: 'Hands-on ways to build each skill at the kitchen table, outside, or on the road' },
        { skill: 'A long view', where: 'Two age bands, 6 to 11 and 11 to 14+, so you can see where each skill is heading' },
      ],
    },
    format: 'Parent Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // COMMUNICATION & WRITING - Individual Guides
  // ═══════════════════════════════════════════════════════════════════
  'adventure-story-map': {
    opening:
      'Your kid walks a place they know like a storyteller, draws a map of it, and writes an adventure that happens right there, on its paths and next to its landmarks. A reader can follow the whole story with the map in hand. Descriptive writing, map-making and story structure in one project.',
    whatsIncluded: [
      'A what-if walk to collect story spots and sense details',
      'Drawing a map from above, with a compass and a paced-out scale',
      'Planning a character, a problem and an ending on the map',
      'Writing the story with sounds, smells and dialogue from the walk',
      'Linking story to map so someone else can follow the route',
    ],
    skillTags: ['Creative Writing', 'Storytelling', 'Planning', 'Narrative', 'Art'],
    // Oct 26 2026: page one with 0 clicks on the default "Name | Category" title.
    seo: {
      title: 'Adventure Story Map: Plan and Write a Story, Ages 6-14',
      description:
        'The guide your family follows to map a real place your kid knows, then write an adventure set right there that a reader can follow on the map. Ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child maps a real place they know well, then sets an invented story inside it. The map forces them to translate a three-dimensional place they can walk through into a flat drawing, and the story forces them to notice the details that make a made-up event feel true. Descriptive writing gets much easier when the setting is a place they can go and stand in.',
      skills: [
        { skill: 'Writing', where: 'Building characters, plot and dialogue on a structured story arc, beginning through end' },
        { skill: 'Observation', where: 'Noticing the real details in a place that make invented events feel authentic' },
        { skill: 'Spatial Thinking', where: 'Translating a real three-dimensional space into a two-dimensional map' },
        { skill: 'Creative Thinking', where: 'Imagining fictional events inside a setting they actually know' },
      ],
    },
    format: 'Project Guide',
  },
  'community-tour-guide': {
    opening:
      'Research, write, and present a guided tour of your community. Kids choose what matters most about where they live, dig up its stories, and lead a real walking tour. A project that connects writing skills with local knowledge and pride in place.',
    whatsIncluded: [
      'Choosing the stops that matter most, and planning the route',
      'Point, tell, ask: a three-part formula for every stop',
      'A practice house tour, then facts and stories from signs, neighbours and local sources',
      'Presentation and delivery practice',
      'Leading the real tour, getting the group involved, then a look back',
    ],
    skillTags: ['Writing', 'Presentation', 'Research', 'Communication', 'Community'],
    insideTheLearning: {
      lead:
        'Your child researches their own town and then runs a real guided tour of it for a live audience. Research turns into a narrative, the narrative has to hold attention, and the route has to flow from one stop to the next. Standing in front of people and leading it is the part that changes them.',
      skills: [
        { skill: 'Research', where: 'Digging up the facts, stories and details about a place they thought they knew' },
        { skill: 'Storytelling', where: 'Turning those facts into a narrative that actually holds attention' },
        { skill: 'Organisation', where: 'Structuring the tour so it flows logically from first stop to last' },
        { skill: 'Public Speaking', where: 'Presenting clearly and confidently to a live audience' },
        { skill: 'Audience Awareness', where: 'Adjusting how they deliver it based on who is actually listening' },
        { skill: 'Confidence', where: 'Standing in front of people and leading the whole experience' },
      ],
    },
    format: 'Project Guide',
  },
  'directions-challenge': {
    opening:
      'Write clear, step-by-step directions and test whether someone else can follow them. Kids discover how hard precise communication really is, and get better at it through practice, testing, and feedback. The kind of writing skill they will use every day of their lives.',
    whatsIncluded: [
      'Pick a route or task and write the first directions',
      'A word-for-word test run where you follow only what was said',
      'Finding the breakdown: vague, missing, out of order or assumed',
      'Rewrite and run it again',
      'Look back: where else being clear matters',
    ],
    skillTags: ['Procedural Writing', 'Clarity', 'Communication', 'Logic', 'Testing'],
    insideTheLearning: {
      lead:
        'Your child writes directions and someone else follows them exactly as written. It goes wrong immediately, which is the point. What is obvious in their head turns out to be missing on the page, and they have to watch a real person get lost to see it.',
      skills: [
        { skill: 'Observation', where: 'Watching where the listener goes wrong and working out which word caused it' },
        { skill: 'Empathy', where: 'Realising that what is obvious to them is not obvious to anyone else' },
        { skill: 'Problem-Solving', where: 'Sequencing the steps properly and fixing the breakdown in real time' },
      ],
    },
    format: 'Project Guide',
  },
  'family-debate-night': {
    opening:
      'A structured debate framework for the whole family. Kids prepare arguments, present their case, respond to counterpoints, and learn to disagree respectfully. Builds persuasive speaking, active listening, and the confidence to express opinions clearly.',
    whatsIncluded: [
      'Silly one-minute warm-up debates to get everyone talking',
      'Topic ideas and a check that both sides are arguable',
      'Researching the best reasons on both sides, then building the case',
      'A timed debate with openings, answers and closings',
      'A fair verdict and a look back at what convinced people',
    ],
    skillTags: ['Persuasion', 'Critical Thinking', 'Listening', 'Public Speaking', 'Respect'],
    insideTheLearning: {
      lead:
        'Your child argues a real position in front of the family, with reasons and evidence rather than volume. They pick a side, research the best point on the other side so they can answer it first, then actually listen to the rebuttal and respond to what was said. Disagreeing well is a rarer skill than winning.',
      skills: [
        { skill: 'Persuasion', where: 'Building a case out of reasons and evidence instead of opinion' },
        { skill: 'Critical Thinking', where: 'Working through both sides of an issue before deciding, then reasoning to a conclusion' },
        { skill: 'Public Speaking', where: 'Presenting the argument clearly and with some confidence' },
        { skill: 'Listening', where: 'Actually hearing the other side and responding to their points, not their person' },
      ],
    },
    format: 'Project Guide',
  },
  'family-recipe-book': {
    opening:
      'Create a family recipe book that captures both the food and the stories behind it. Kids interview family members, cook each dish from their own notes, and write instructions clear enough for anyone to follow. Procedural writing meets family storytelling in a meaningful keepsake.',
    whatsIncluded: [
      'Taste detective: guess the ingredients, then check with the cook',
      'Interviewing the cooks for the recipe and the story',
      'Cooking from their own notes to find the gaps',
      'Recipe cards a stranger could follow',
      'Putting the cookbook together and giving it back',
    ],
    skillTags: ['Procedural Writing', 'Interviewing', 'Design', 'Family History', 'Storytelling'],
    insideTheLearning: {
      lead:
        'Your child interviews the family, collects the recipes nobody has written down, and turns them into a book someone else could actually cook from. Procedural writing is unforgiving: if a step is missing, the dish fails. Editing for clarity has never had a more obvious test.',
      skills: [
        { skill: 'Writing', where: 'Writing step-by-step instructions clear enough for a stranger to follow, then editing out every ambiguity' },
        { skill: 'Organisation', where: 'Structuring a multi-recipe book with formatting that stays consistent throughout' },
      ],
    },
    format: 'Project Guide',
  },
  'market-stall-pitch': {
    opening:
      'Your kid picks something to sell, prices it to make a profit, writes a 30-second pitch and sells it to real customers at a stall, then counts up the money. Persuasion, money math and the nerve to handle a no.',
    whatsIncluded: [
      'A sell-me-this warm-up with any object in the room',
      'Knowing the product: what it does and why someone wants it',
      'A 30-second pitch: hook, benefit, price, ask',
      'Setting up a stall and selling to real customers',
      'Pricing that covers costs, making change and working out profit',
    ],
    skillTags: ['Persuasion', 'Communication', 'Entrepreneurship', 'Public Speaking', 'Confidence'],
    insideTheLearning: {
      lead:
        'Your child pitches a real product to real people who can walk away. That is the whole thing. They read the customer in front of them, adjust on the fly, handle the objection they did not expect, and keep going after someone says no.',
      skills: [
        { skill: 'Persuasion', where: 'Convincing someone the product is worth their time or their money' },
        { skill: 'Audience Awareness', where: 'Reading the customer and changing the message to suit them' },
        { skill: 'Confidence', where: 'Speaking up, holding eye contact, and handling rejection without folding' },
        { skill: 'Entrepreneurship', where: 'Understanding value, pricing, and what a customer actually wants' },
        { skill: 'Creative Thinking', where: 'Finding an interesting way to present the product, and answering objections on the spot' },
      ],
    },
    format: 'Project Guide',
  },
  'mini-magazine-creator': {
    opening:
      'Your child picks a topic they could talk about for hours and makes a whole magazine about it: an article, a tips list, a quiz, a how-to, each with a headline that makes someone want to read it. They research the facts, design the pages, and hand copies to real readers.',
    whatsIncluded: [
      'Cover remix warm-up and issue planning',
      'Research with a second-source check',
      'Four kinds of writing, each with its own headline',
      'Booklet layout and a first-time-reader edit',
      'Publishing to readers and planning Issue 2',
    ],
    skillTags: ['Writing', 'Design', 'Multiple Text Types', 'Creativity', 'Publishing'],
    insideTheLearning: {
      lead:
        'Your child produces a whole magazine, and the point is that no two pages are the same kind of writing. An article, a tips list, a quiz, a how-to. Four writing styles in one project, each with a different job, all edited to hold together.',
      skills: [
        { skill: 'Writing', where: 'Informational, opinion, procedural and playful writing in one publication, then edited to hold together' },
        { skill: 'Research', where: 'Finding real facts and information to stand the articles up' },
        { skill: 'Audience Awareness', where: 'Writing something a reader would actually enjoy and use, and laying it out to be read' },
      ],
    },
    format: 'Project Guide',
  },
  'my-review-column': {
    opening:
      'Your child becomes a reviewer: a blind taste test, a rating system they invent, then reviews of real things from their own week, each with an opinion, a reason, proof and one fair downside, good enough for someone else to decide from.',
    whatsIncluded: [
      'A blind taste test warm-up',
      'Invent your own rating system',
      'Reviewer\'s-eye notes and cost per use',
      'Opinion, reason, proof, downside, verdict',
      'Publish the column and test it on readers',
    ],
    skillTags: ['Opinion Writing', 'Critical Analysis', 'Communication', 'Voice', 'Math'],
    insideTheLearning: {
      lead:
        'Your child writes reviews of real things and has to be fair rather than just enthusiastic. An opinion needs specific reasons behind it. A description needs enough detail that a reader can picture it. Doing several in the same format is where the discipline comes in.',
      skills: [
        { skill: 'Writing', where: 'Forming a clear opinion, stating it confidently, and backing it with specific evidence' },
        { skill: 'Critical Thinking', where: 'Evaluating something fairly rather than emotionally' },
        { skill: 'Audience Awareness', where: 'Writing something genuinely useful to someone else, in a repeatable structure' },
      ],
    },
    format: 'Project Guide',
  },
  'neighbourhood-interview': {
    opening:
      'Your kid interviews someone in your community, a neighbour, the baker, the librarian, about their work and their life, then writes a short profile that opens with a scene and uses their exact words, and gives a copy back to them. Interviewing, listening and the nerve to go and ask first.',
    whatsIncluded: [
      'A 2-minute reporter warm-up',
      'Turning closed questions into open ones',
      'Running the interview and following up',
      'Writing a profile: scene, quote, detail, why',
      'Giving the profile back to the person',
    ],
    skillTags: ['Interviewing', 'Showing Not Telling', 'Empathy', 'Writing', 'Communication'],
    insideTheLearning: {
      lead:
        'Your child interviews someone in your community, from a grandparent to the baker. Open questions rather than yes-or-no ones. Notes while the person is still talking. Then a long conversation turned into a short profile that opens with a scene and uses the person\'s own words.',
      skills: [
        { skill: 'Communication', where: 'Asking open questions that invite a real answer, and taking notes while someone speaks' },
        { skill: 'Showing Not Telling', where: 'Letting a scene and a quote show who someone is' },
        { skill: 'Empathy', where: 'Understanding a perspective and a life that is not theirs' },
      ],
    },
    format: 'Project Guide',
  },
  'trail-guide-creator': {
    opening:
      'Your kid designs a walking trail in a real place they know, a park, a trail, your street or the garden, and writes a trail guide someone else can follow alone. Descriptive writing, a numbered map and a real test walk.',
    whatsIncluded: [
      'Find-my-tree blindfold game',
      'Walk-and-notice with all the senses',
      'Numbered map with step counts, plus a 15-minute short loop',
      'Stop pattern: where, look, fact, next',
      'A test walk by someone who has never been, then fixes',
    ],
    skillTags: ['Descriptive Writing', 'Observation', 'Nature', 'Geography', 'Design'],
    insideTheLearning: {
      lead:
        'Your child writes a real trail guide for a walk near you, aimed at someone who has never been. That constraint changes everything. Every landmark they were going to skip has to be described, and the stops have to be ordered so a stranger does not get lost.',
      skills: [
        { skill: 'Writing', where: 'Descriptive writing that brings the place alive, plus clear informational writing a reader can act on' },
        { skill: 'Observation', where: 'Noticing the details in the natural world that most people walk straight past' },
        { skill: 'Organisation', where: 'Structuring a multi-stop guide in an order that makes sense on the ground' },
        { skill: 'Audience Awareness', where: 'Writing for someone who has never set foot there, and laying it out to be used' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // ENTREPRENEURSHIP - Individual Guides
  // ═══════════════════════════════════════════════════════════════════
  'brand-builder': {
    opening:
      'Build a complete brand identity from scratch: name, logo, personality, values, and visual style. Kids learn what makes a brand memorable and why it matters. Creativity, communication, and strategic thinking wrapped into one hands-on project.',
    whatsIncluded: [
      'Brand identity creation guide',
      'Name brainstorming and testing activities',
      'Logo design and visual identity planning',
      'Brand personality and values definition',
      'Brand presentation and pitch',
    ],
    skillTags: ['Creativity', 'Communication', 'Design', 'Marketing', 'Identity'],
    insideTheLearning: {
      lead:
        'Your child builds a brand from nothing: the name, the logo, the colours, the personality, and the sentence that explains it. Then they pitch it and someone tells them what does not work. Deciding which feedback to take and which to defend is most of the lesson.',
      skills: [
        { skill: 'Art', where: 'Designing a logo and choosing colours that stay consistent across everything' },
        { skill: 'Storytelling', where: 'Writing a tagline and pitching the brand personality in a sentence' },
        { skill: 'Critical Thinking', where: 'Taking feedback on the design and deciding what to change and what to defend' },
        { skill: 'Creative Thinking', where: 'Making something original instead of a copy of a brand they already like' },
      ],
    },
    format: 'Project Guide',
  },
  'business-failure-lab': {
    opening:
      'Analyse real business failures, figure out what went wrong, and extract lessons that apply to any venture. Kids build resilience and critical thinking by studying mistakes, and learn that failure is a normal, useful part of entrepreneurship.',
    whatsIncluded: [
      'Business failure case studies for analysis',
      'Root cause analysis framework',
      'Lesson extraction and pattern recognition',
      'Resilience building discussion prompts',
      '"What would you do differently?" challenges',
    ],
    skillTags: ['Critical Thinking', 'Resilience', 'Problem-Solving', 'Analysis', 'Entrepreneurship'],
    insideTheLearning: {
      lead:
        'Your child takes real businesses that failed and works out why, which is almost never the obvious reason. They trace root causes, see how the problems fed each other, and design a fix that handles more than one at a time. Studying failure on purpose makes setbacks feel like information instead of a verdict.',
      skills: [
        { skill: 'Critical Thinking', where: 'Identifying the root cause rather than the surface reason everyone repeats' },
        { skill: 'Systems Thinking', where: 'Seeing how the separate problems connected to each other' },
        { skill: 'Problem-Solving', where: 'Designing a fix that addresses several factors at once' },
        { skill: 'Adaptability', where: 'Working out what the business should have changed, and when' },
        { skill: 'Resilience', where: 'Treating a setback as something to learn from rather than a final answer' },
        { skill: 'Communication', where: 'Telling the story of the failure so the lesson actually lands' },
      ],
    },
    format: 'Project Guide',
  },
  'community-service-business': {
    opening:
      'Design and launch a service-based business with a genuine social mission. Kids find a community need and build a business that helps, combining empathy with entrepreneurship, service with strategy. Social entrepreneurship that teaches both impact and business skills.',
    whatsIncluded: [
      'Social enterprise planning guide',
      'Community needs assessment activities',
      'Service design and delivery planning',
      'Impact measurement and reflection',
      'Marketing for purpose-driven businesses',
    ],
    skillTags: ['Social Entrepreneurship', 'Empathy', 'Planning', 'Community', 'Business'],
    insideTheLearning: {
      lead:
        'Your child spots a real need in the neighbourhood and builds a small service business around solving it. The catch is that the need has to be genuine, so they have to look properly and ask people rather than guess. Then they promote it, and the feedback tells them what they got wrong.',
      skills: [
        { skill: 'Observation', where: 'Spotting a need that actually exists rather than one they assumed' },
        { skill: 'Problem-Solving', where: 'Designing a service that genuinely solves it' },
        { skill: 'Planning', where: 'Working out the steps, the timing and what it takes to deliver' },
        { skill: 'Communication', where: 'Promoting it to the people who would actually use it' },
        { skill: 'Resilience', where: 'Taking the feedback and improving the service instead of defending it' },
      ],
    },
    format: 'Project Guide',
  },
  'customer-discovery': {
    opening:
      'Conduct real customer interviews, gather honest feedback, and use it to make a business idea better. Kids learn the most important entrepreneurship skill: listening before building. Research, communication, and critical thinking in one hands-on challenge.',
    whatsIncluded: [
      'Customer interview planning guide',
      'Question design and interviewing tips',
      'Feedback analysis and pattern finding',
      'Idea refinement based on real data',
      'Pivot or persevere decision framework',
    ],
    skillTags: ['Research', 'Communication', 'Listening', 'Critical Thinking', 'Entrepreneurship'],
    insideTheLearning: {
      lead:
        'Your child interviews real people about a real idea, before building anything. The hard part is asking questions that get honest answers instead of polite ones, then finding the pattern across what people said. Sometimes the data says the idea is wrong, and deciding what to do with that is the lesson.',
      skills: [
        { skill: 'Research', where: 'Designing questions that get real data rather than agreement' },
        { skill: 'Communication', where: 'Asking, listening properly, and following up on what they hear' },
        { skill: 'Empathy', where: 'Understanding the need behind what people actually say' },
        { skill: 'Critical Thinking', where: 'Finding patterns, testing assumptions, and drawing a conclusion that holds' },
        { skill: 'Entrepreneurship', where: 'Turning what they learned into a decision about the idea itself' },
      ],
    },
    format: 'Project Guide',
  },
  'investor-pitch': {
    opening:
      'Create a compelling investor pitch with financial reasoning, risk assessment, and persuasive presentation skills all in one project. Kids learn to communicate the value of an idea, back it up with numbers, and present with confidence. Business thinking meets public speaking.',
    whatsIncluded: [
      'Investor pitch preparation guide',
      'Financial projection basics',
      'Risk assessment and mitigation planning',
      'Pitch deck design and storytelling',
      'Delivery practice and Q&A preparation',
    ],
    skillTags: ['Financial Reasoning', 'Persuasion', 'Public Speaking', 'Risk Assessment', 'Planning'],
    insideTheLearning: {
      lead:
        'Your child plays the investor rather than the founder, which flips everything. They read the numbers, find the risk hiding behind the optimism, and decide where the money goes. Then they justify the call out loud, and change their mind when the evidence says to.',
      skills: [
        { skill: 'Critical Thinking', where: 'Reading costs, revenue and profit, and spotting the strengths and the risks' },
        { skill: 'Decision-Making', where: 'Weighing risk against reward and allocating limited resources strategically' },
        { skill: 'Communication', where: 'Explaining the reasoning behind the call, and reassessing when it does not hold' },
      ],
    },
    format: 'Project Guide',
  },
  'marketing-campaign': {
    opening:
      'Your child gets real people to notice something real. They pick one kind of person to reach, give it a name, colours and a simple logo, and write one clear message. Then they put it where that person will see it, with a way to tell the signs apart, and count the responses to find out which one actually worked.',
    whatsIncluded: [
      'A 5-step guide from picking who to reach to counting what worked',
      'A worked example that shows why one person beats everyone',
      'Who are they card and Look and feel card',
      'One message card and Where they\'ll see it card',
      'Counting every response, and changing one thing for next time',
    ],
    skillTags: ['Entrepreneurship', 'Marketing', 'Persuasive Writing', 'Design', 'Data'],
    insideTheLearning: {
      lead:
        'Your child learns that a good campaign talks to one kind of person. They give it a name and a look, say one clear thing in the place that person will see it, and count the responses so they know what worked instead of guessing.',
      skills: [
        { skill: 'Writing', where: 'Writing a headline and one clear message' },
        { skill: 'Creativity', where: 'Choosing a name, colours, a logo and a tagline' },
        { skill: 'Communication', where: 'Picking words for one kind of person' },
        { skill: 'Math', where: 'Counting and comparing responses from each place' },
        { skill: 'Critical Thinking', where: 'Changing one thing and checking if it worked better' },
      ],
    },
    format: 'Project Guide',
  },
  'pricing-experiment': {
    opening:
      'Your child finds the right price for something real by testing it, not guessing. They work out what one costs to make, check what others charge, pick two prices and predict which will win. Then they sell at both with real buyers, try a bigger size or a bundle, and settle on the price their own numbers support.',
    whatsIncluded: [
      'A 5-step guide from the cost of one to a tested price',
      'A worked example where the higher price keeps more money',
      'Cost of one card and Market check card',
      'Test tally card and Value ideas card',
      'A value test with real buyers before choosing the final price',
    ],
    skillTags: ['Financial Literacy', 'Math', 'Experimentation', 'Critical Thinking', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child learns that the price that sells the most is not always the price that makes the most. They find their floor, run a fair test with real buyers and let their own numbers decide.',
      skills: [
        { skill: 'Math', where: 'Working out the cost of one, money in and money kept at each price' },
        { skill: 'Science', where: 'Running a fair test where only the price changes' },
        { skill: 'Financial Literacy', where: 'Seeing how costs, deals and value shape a price' },
        { skill: 'Research', where: 'Checking what shops and other sellers charge' },
        { skill: 'Communication', where: 'Explaining their final price using real numbers' },
      ],
    },
    format: 'Project Guide',
  },
  'product-design-lab': {
    opening:
      'Use design thinking to create a product that solves a real problem. Kids identify needs, brainstorm solutions, build prototypes, test with users, and iterate. The same process real designers and engineers use, scaled for kids and applied to problems they actually care about.',
    whatsIncluded: [
      'Design thinking process guide',
      'Need-finding and empathy mapping',
      'Brainstorming and idea selection',
      'Prototyping with everyday materials',
      'User testing and iteration cycles',
    ],
    skillTags: ['Design Thinking', 'Problem-Solving', 'Creativity', 'Engineering', 'Empathy'],
    insideTheLearning: {
      lead:
        'Your child finds something frustrating in your house and designs a product to fix it. Need-finding first, then brainstorming, then a prototype out of everyday materials, then a real user who tells them what is wrong with it. Then they do it again, better.',
      skills: [
        { skill: 'Design Thinking', where: 'Working the full loop: find the problem, brainstorm, prototype, improve' },
        { skill: 'Creative Thinking', where: 'Inventing the thing, designing it and naming it' },
        { skill: 'Critical Thinking', where: 'Evaluating which of their ideas would actually work' },
        { skill: 'Communication', where: 'Pitching the design and absorbing user feedback without defending' },
        { skill: 'Executive Functioning', where: 'Planning the project, managing it and revising when the plan slips' },
      ],
    },
    format: 'Project Guide',
  },
  'supply-chain-detective': {
    opening:
      'Your child finds out how everyday things get to your kitchen. They read the labels in your cupboard, trace one product back to where it started and ask a real person in the chain, like someone at the store or a farmer at the market. Then they count the miles and the people it took, and find the weak link that breaks first.',
    whatsIncluded: [
      'A 5-step guide from the cupboard labels to the weak link',
      'A worked example that follows a banana back to the farm',
      'Label clues card and The links card',
      'Ask the chain card and Weak links card',
      'A map of their product\'s chain, with its weakest link marked',
    ],
    skillTags: ['Systems Thinking', 'Geography', 'Research', 'Economics', 'Global Awareness'],
    insideTheLearning: {
      lead:
        'Your child learns that nothing comes from the store. The store is the last stop on a long trip, and every stop has a place and a person behind it. They read real labels, ask real people and tell a fact from a guess.',
      skills: [
        { skill: 'Geography', where: 'Mapping where each product and ingredient started' },
        { skill: 'Research', where: 'Reading labels, looking things up and marking every guess' },
        { skill: 'Communication', where: 'Asking a store worker, a farmer or a company about their link' },
        { skill: 'Math', where: 'Estimating distances and counting the jobs behind one product' },
        { skill: 'Systems Thinking', where: 'Finding the weak link and what happens when it breaks' },
      ],
    },
    format: 'Project Guide',
  },
  'shark-tank-pitch': {
    seo: {
      title: 'Shark Tank Pitch for Kids: Business Pitch Project, Ages 6-14',
      description:
        'A ready-to-run Shark Tank style pitch project. Kids work out the numbers, write the pitch, face family sharks and sign a real deal. Ages 6-14, low prep.',
    },
    opening:
      'Your child asks the family for real backing, Shark Tank style. They build the numbers for their business, decide exactly what they are asking for and what the shark gets back, and write a one-minute pitch. Then they face a panel of family sharks, choose a deal, sign it and pay it back on time.',
    whatsIncluded: [
      'A 5-step guide from the numbers to a deal they pay back',
      'A worked example that turns a favour into a real ask',
      'Numbers card and Deal options card',
      'Pitch parts card and Shark panel card with questions and scoring',
      'Our deal page that both sides sign',
    ],
    skillTags: ['Public Speaking', 'Financial Thinking', 'Persuasion', 'Entrepreneurship', 'Confidence'],
    insideTheLearning: {
      lead:
        'Your child learns that a good ask is not a favour. They work out what they need, decide what the shark gets back, pitch it in a minute to family sharks who ask hard questions, then sign a real deal and keep it.',
      skills: [
        { skill: 'Financial Literacy', where: 'Working out the start-up money, what is left from each sale and how many sales pay it back' },
        { skill: 'Persuasion', where: 'Building a one-minute pitch with a hook, a problem, a solution, the numbers and the ask' },
        { skill: 'Public Speaking', where: 'Pitching out loud and answering the sharks calmly' },
        { skill: 'Responsibility', where: 'Signing a deal, tracking payments and checking in on the dates they agreed' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // PLANNING & PROBLEM-SOLVING - Individual Guides
  // ═══════════════════════════════════════════════════════════════════
  'emergency-ready': {
    opening:
      'Your child builds the family emergency plan for real: a map with two ways out of every room, a meeting spot outside, a fire drill you actually run and time, a three-day stay-home kit with the water worked out, and a contact card in every pocket. Then a surprise drill with a twist tests it. Calm, practical readiness that kids feel safer for knowing.',
    whatsIncluded: [
      '5 steps from walking the house to a surprise drill',
      'Two ways out of every room, mapped and tested',
      'A timed fire drill and a meeting spot',
      'Three-day kit math: people × litres × days',
      'Contact cards and twist cards in a Ready Toolkit',
    ],
    skillTags: ['Critical Thinking', 'Life Skills', 'Planning', 'Decision-Making', 'Resilience'],
    insideTheLearning: {
      lead:
        'Your child builds a real emergency plan for your home and learns that emergencies come in two kinds: two minutes to get out, or three days at home. One needs speed, the other needs supplies, and planning both is genuinely hard thinking. Not fear-based: practical readiness the whole family uses.',
      skills: [
        { skill: 'Critical Thinking', where: 'Sorting emergencies into leave-fast and stay-home, then finding the weakest link' },
        { skill: 'Planning', where: 'Sequencing and organising the plan so it works when it is needed' },
        { skill: 'Communication', where: 'Writing it clearly enough that anyone in the house could follow it' },
        { skill: 'Life Skills', where: 'Practical safety awareness they carry for good' },
        { skill: 'Executive Functioning', where: 'Managing the tasks and thinking ahead of the problem' },
      ],
    },
    format: 'Project Guide',
  },
  'everyday-redesign': {
    opening:
      'Your child picks something at home that bugs everyone, like lost shoes, a cluttered counter or the dinner rush, and redesigns it for real. They count the problem for a week, interview the family, keep asking why until they find the real cause, then build a fix that makes the right thing the easy thing. A second week of counting shows whether it worked.',
    whatsIncluded: [
      '5 steps from counting the problem to a week-long test',
      'Family interviews about what really bugs everyone',
      'Five whys to get past the symptom to the cause',
      'Redesign rules that make the right thing the easy thing',
      'Before and after numbers in a Redesign Toolkit',
    ],
    skillTags: ['Design Thinking', 'Critical Thinking', 'Systems Thinking', 'Life Skills', 'Problem-Solving'],
    insideTheLearning: {
      lead:
        'Your child learns that most everyday problems are not about people trying too little: they are about a system that makes the wrong thing easy. Telling everyone to try harder rarely works. Moving the shoe basket to where shoes actually come off does, and the count proves it.',
      skills: [
        { skill: 'Critical Thinking', where: 'Asking why until they reach the real cause, not the annoying symptom' },
        { skill: 'Math', where: 'Tallying the problem for a week, then comparing before and after' },
        { skill: 'Communication', where: 'Interviewing the family and getting everyone on board with the fix' },
        { skill: 'Creativity', where: 'Designing a fix that fits how people actually behave' },
        { skill: 'Life Skills', where: 'Running a real part of the home better, with their own system' },
      ],
    },
    format: 'Project Guide',
  },
  'fix-it-detective': {
    opening:
      'Your child becomes the household repair detective. They hunt for things that are loose, stuck or not working, describe exactly what is wrong, check the easy suspects first, then plan a fix with you and test whether it held. A clear safety card spells out what kids can open and what stays with an adult.',
    whatsIncluded: [
      'A 5-step guide from spotting the problem to testing the fix',
      'A worked example that diagnoses a flashlight step by step',
      'Easy suspects card: power, loose, dirty, dry, worn',
      'Safety rules card and common fixes card',
      'Fix-it log to record each repair',
    ],
    skillTags: ['Problem-Solving', 'Life Skills', 'Critical Thinking', 'Planning', 'Practical Skills'],
    insideTheLearning: {
      lead:
        'Your child learns to diagnose before they repair. They describe the symptom exactly, rule out the easy causes one at a time, plan the fix with you and then test it. Real household things, handled safely, with a parent beside them.',
      skills: [
        { skill: 'Problem-Solving', where: 'Working from the symptom to the cause to a fix that holds' },
        { skill: 'Critical Thinking', where: 'Testing one suspect at a time and ruling causes out' },
        { skill: 'Planning', where: 'Listing the tools and the steps before opening anything' },
        { skill: 'Research', where: 'Looking up how the thing works and how others have fixed it' },
        { skill: 'Life Skills', where: 'Using tools safely and knowing when to call an adult or a pro' },
      ],
    },
    format: 'Project Guide',
  },
  'neighbourhood-problem-spotter': {
    opening:
      'Your child walks the neighbourhood with you and looks at it like a detective. They spot what could work better, pick one problem worth solving, gather real evidence and find out why it happens. Then they design the simplest fix that could work, pitch it to someone who can say yes, and take care of one small part themselves.',
    whatsIncluded: [
      'A 5-step guide from the first walk to a real pitch',
      'A worked example that turns a grumble into a proposal',
      'What to look for card and Pick one card',
      'Who looks after it card and 30-second Pitch it card',
      'Proposal page to fill in and send',
    ],
    skillTags: ['Critical Thinking', 'Civic Engagement', 'Problem-Solving', 'Observation', 'Communication'],
    insideTheLearning: {
      lead:
        'Your child learns the difference between a complaint and a proposal. They walk their own neighbourhood, count what they see, talk to the people it affects and keep asking why. Then they make a short case to the person who can actually do something about it.',
      skills: [
        { skill: 'Critical Thinking', where: 'Getting from what they see to what is really causing it' },
        { skill: 'Math', where: 'Counting, tallying and comparing across several visits' },
        { skill: 'Geography', where: 'Mapping the route and looking for patterns on the map' },
        { skill: 'Problem-Solving', where: 'Choosing the simplest fix and answering objections' },
        { skill: 'Communication', where: 'Making a 30-second case to someone who can say yes' },
      ],
    },
    format: 'Project Guide',
  },
  'outdoor-survival-planner': {
    opening:
      'Your child learns what to do when something goes wrong outside, the calm way. They pick a scenario like a lost trail or a storm, put the priorities in order, work out what they could use around them and practise real skills with you. Then they set turn-back rules and write the trip plan your family takes on its next outing.',
    whatsIncluded: [
      'A 5-step guide from choosing a scenario to a real trip plan',
      'A worked example of what to do if you get lost',
      'Scenarios card and Priorities card',
      'If you\'re lost card and Skills to try card',
      'Trip plan to fill in before every outing',
    ],
    skillTags: ['Planning', 'Critical Thinking', 'Outdoor Skills', 'Resourcefulness', 'Life Skills'],
    insideTheLearning: {
      lead:
        'Your child learns that the first job in an emergency is to stop and think. They work out what comes first in a realistic situation, use what is around them, then go outside with you and test whether their shelter and signals really work.',
      skills: [
        { skill: 'Critical Thinking', where: 'Deciding what comes first and when the usual order changes' },
        { skill: 'Planning', where: 'Writing a real trip plan and leaving it with someone at home' },
        { skill: 'Problem-Solving', where: 'Turning ordinary things into what they need and setting turn-back rules' },
        { skill: 'Science', where: 'Weather, body heat and how to stay warm and dry' },
        { skill: 'Geography', where: 'Using landmarks and directions to read a place' },
      ],
    },
    format: 'Project Guide',
  },
  'pack-like-a-pro': {
    opening:
      'Your child packs their own bag for a real trip. They work out what the trip actually needs, list everything they want, cut it down to fit real limits, then pack it and put it to the test. After the trip, they see what came home unused and build a packing list they can use year after year.',
    whatsIncluded: [
      'A 5-step guide from reading the trip to a reusable list',
      'A worked example that cuts one overstuffed bag down',
      'Read the trip card and Sort it card',
      'Packing tricks card and Trip tests card',
      'My always list to use on every trip',
    ],
    skillTags: ['Planning', 'Life Skills', 'Critical Thinking', 'Independence', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child takes charge of their own bag and finds out what trade-offs really feel like. They read the forecast, make the cuts themselves, carry what they chose, and learn from what came home unused. Passports, medicine and money stay with you.',
      skills: [
        { skill: 'Planning', where: 'Working out what the trip actually needs before packing' },
        { skill: 'Critical Thinking', where: 'Sorting need from want and defending every choice' },
        { skill: 'Math', where: 'Counting days, outfits and what fits the limit' },
        { skill: 'Problem-Solving', where: 'Finding things that do two jobs and passing the trip tests' },
        { skill: 'Life Skills', where: 'Being in charge of their own things, year after year' },
      ],
    },
    format: 'Project Guide',
  },
  'scavenger-hunt-designer': {
    opening:
      'Your child designs and runs a real scavenger hunt for the family. They pick a theme, scout the spots, write clues that make players think, map the route and set the rules. Then they test it, run the whole event from the welcome to the prize, and make it better for the next round.',
    whatsIncluded: [
      'A 5-step guide from theme to a full event',
      'A worked example that tests and fixes one clue',
      'Themes card and Clue types card',
      'Rules to decide card and Hiccups card',
      'Hunt plan page for every spot, clue and hint',
    ],
    skillTags: ['Planning', 'Creative Writing', 'Problem-Solving', 'Leadership', 'Communication'],
    seo: {
      title: "Design Your Own Scavenger Hunt: Kids' Project, Ages 6-14",
      description:
        'Kids design and run their own scavenger hunt: pick a theme, write the clues, map the route, test it on the family and make it better. Ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child is in charge of an event other people actually play. They have to think like someone who does not know the answer, write just enough, test it on you and fix what breaks. Then they run the whole thing.',
      skills: [
        { skill: 'Writing', where: 'Writing riddles and rules a new player can follow' },
        { skill: 'Planning', where: 'Sequencing the clues and building the route backwards from the finish' },
        { skill: 'Geography', where: 'Scouting spots, using landmarks and drawing the map' },
        { skill: 'Math', where: 'Counting steps, estimating time and keeping score' },
        { skill: 'Communication', where: 'Hosting the event and giving hints without giving it away' },
      ],
    },
    format: 'Project Guide',
  },
  'swap-day-challenge': {
    opening:
      'Your child runs the house for a day or half a day while you work for them. They find all the work that keeps a home going, including the remembering and deciding nobody sees, then plan the day and the meals and handle what goes wrong. Afterwards they keep one job for good.',
    whatsIncluded: [
      'A 5-step guide from finding the work to keeping one job',
      'A worked example that shows what is inside one chore',
      'Where to look card and The invisible work card',
      'Swap rules card and Interruptions card',
      'Swap Day plan to fill in and compare with the real day',
    ],
    skillTags: ['Life Skills', 'Planning', 'Empathy', 'Time Management', 'Responsibility'],
    insideTheLearning: {
      lead:
        'Your child finds out what it takes to keep a home going, and most of it is the part nobody sees. They plan the day, make the calls, run it with you as the employee and then keep one job for good.',
      skills: [
        { skill: 'Planning', where: 'Scheduling the day and working out what has to happen first' },
        { skill: 'Math', where: 'Elapsed time, portions and how long things really take' },
        { skill: 'Empathy', where: 'Feeling what other people in the home carry' },
        { skill: 'Problem-Solving', where: 'Deciding what comes first when two things clash' },
        { skill: 'Life Skills', where: 'Cooking, cleaning and keeping one job for good' },
      ],
    },
    format: 'Project Guide',
  },
  'what-if-scenario-lab': {
    opening:
      'Your child takes a big what-if, like keeping only ten things, and thinks it all the way through. They map what would really happen by Day 3 and Day 7, ask someone who has lived something like it, make a plan, try a small slice of it for real, then take it back to someone who knows.',
    whatsIncluded: [
      'A 5-step guide from a big question to a plan someone who knows has checked',
      'A worked example that shows how to go past the first answer',
      'What-ifs card and Keep asking card',
      'Try a slice card and Ask them card',
      'A final plan, checked by someone who has lived it',
    ],
    skillTags: ['Critical Thinking', 'Planning', 'Curiosity', 'Trade-Offs', 'Communication'],
    insideTheLearning: {
      lead:
        'Your child follows one big question past the first easy answer. They talk to someone who has lived something like it, make hard choices, test a small piece for real and then take it back to be checked.',
      skills: [
        { skill: 'Critical Thinking', where: 'Asking and then what, day by day, until the real problems show up' },
        { skill: 'Research', where: 'Asking someone who has lived it and finding out what surprised them' },
        { skill: 'Planning', where: 'Working out Day 1, the biggest problems and what to give up' },
        { skill: 'Science', where: 'Working out what a home really runs on, and what runs out first' },
        { skill: 'Communication', where: 'Asking for honest feedback and changing the plan' },
      ],
    },
    format: 'Project Guide',
  },
  'decision-lab': {
    opening:
      'Your child works through tough little decisions, the kind with no easy answer. They say a gut reaction, find the options nobody mentioned, stand on each one to see who it touches, hold up under pressure, then use what they learned on a real decision of their own and check back a week later.',
    whatsIncluded: [
      'A 5-step guide from gut reaction to a real decision',
      'A worked example that shows how to look past the first two options',
      'Nobody would know card and With other people card',
      'Ways out card and Pressure card',
      'Their own question list, used on a real decision and checked a week later',
    ],
    skillTags: ['Decision-Making', 'Critical Thinking', 'Empathy', 'Communication', 'Independence'],
    insideTheLearning: {
      lead:
        'Your child learns to slow down on the choices that are actually hard. They find more options than they thought they had, stand where someone else stands, feel the pressure to change their mind and then make a real call of their own.',
      skills: [
        { skill: 'Critical Thinking', where: 'Finding more than two options and following each one through' },
        { skill: 'Decision-Making', where: 'Choosing, saying how sure they are and checking back a week later' },
        { skill: 'Empathy', where: 'Standing where the other person stands and saying how it looks from there' },
        { skill: 'Communication', where: 'Explaining a choice and defending it when people lean on them' },
        { skill: 'Self-Awareness', where: 'Noticing what matters to them and which pressure is hardest' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // WORLDSCHOOLING - Individual Guides
  // ═══════════════════════════════════════════════════════════════════
  'cultural-celebration-journal': {
    opening:
      'Your kid goes to a real festival or celebration where you are staying and works out what it says about the place. They find out what it celebrates, watch closely, ask someone it belongs to, join in like locals do, then write it up in their celebration journal.',
    whatsIncluded: [
      'Five steps, from finding out what it celebrates to writing the page',
      'Find out first, Watch for, Ask someone and Be a good guest cards',
      'A worked example: the flower and coffee fair in Boquete, Panama',
      'A celebration journal page: what it celebrates, what they saw and what it shows',
      'Three levels per step, for any festival, anywhere',
    ],
    skillTags: ['Cultural Awareness', 'Observation', 'Writing', 'Geography', 'Communication'],
    insideTheLearning: {
      lead:
        'Your kid finds out what a real celebration is for before they go, so every display, dish and song becomes a clue. They ask someone it belongs to, join in the way locals do, then write a page that explains what the celebration shows about the place.',
      skills: [
        { skill: 'Social Studies', where: 'Why people here celebrate what they do' },
        { skill: 'Geography', where: 'How the land and climate shape a celebration' },
        { skill: 'History', where: 'How a tradition started and how it changed' },
        { skill: 'Writing', where: 'A journal page that explains, not just lists' },
        { skill: 'Communication', where: 'Asking a local one good question and listening to the answer' },
      ],
    },
    format: 'Project Guide',
  },
  'currency-market-math': {
    opening:
      'Turn every market visit into a maths lesson. Kids convert currencies, compare prices, calculate change in a new monetary system, and practise mental maths in real markets. Financial literacy and global awareness through real-world transactions.',
    whatsIncluded: [
      'Currency conversion challenges and exchange rate practice',
      'Price comparison activities for real markets',
      'Mental maths and change-calculation exercises',
      'Budget tracking for travel days',
      'Reflection on cost of living differences',
    ],
    skillTags: ['Maths', 'Financial Literacy', 'Mental Maths', 'Currency', 'Real-World'],
    insideTheLearning: {
      lead:
        'Your child does the maths in a real market, in a real currency, with real prices. Converting, comparing and calculating change under time pressure is arithmetic that matters immediately. Then they work out why the same thing costs what it costs here and not somewhere else.',
      skills: [
        { skill: 'Math', where: 'Addition, subtraction, multiplication, division and decimals, done at the stall' },
        { skill: 'Financial Literacy', where: 'Understanding money and budgeting when the spending choices are theirs' },
        { skill: 'Problem-Solving', where: 'Working backwards from a total and comparing options on the spot' },
        { skill: 'Critical Thinking', where: 'Asking why prices differ, and what that says about a place' },
      ],
    },
    format: 'Activity Guide',
  },
  'everyday-life-comparison': {
    opening:
      'Compare daily life in a new place to home: how people get around, what they eat, how schools work, what kids do for fun. Kids observe carefully, ask good questions, and reflect on what is the same, what is different, and why. Cultural awareness through everyday curiosity.',
    whatsIncluded: [
      'Comparison frameworks for everyday systems',
      'Observation prompts for transport, food, school, and play',
      'Side-by-side comparison templates',
      'Reflection on similarities and differences',
      'Discussion starters for the whole family',
    ],
    skillTags: ['Cultural Awareness', 'Observation', 'Reflection', 'Critical Thinking'],
    // Oct 26 2026: page one with 0 clicks on the default "Name | Category" title.
    seo: {
      title: 'Everyday Life Comparison: A Worldschooling Guide for Kids',
      description:
        'The guide your family follows to compare daily life somewhere new with home: transport, food, school and play, and why they differ. Ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child looks closely at how ordinary life works somewhere else, transport, food, school, play, and compares it with their own. The interesting part is never the difference itself, it is working out why it is that way. Curiosity aimed at things they normally walk past.',
      skills: [
        { skill: 'Observation', where: 'Noticing the details in a daily routine and asking why they are like that' },
        { skill: 'Cultural Awareness', where: 'Understanding how the way people live reflects values and place' },
        { skill: 'Empathy', where: 'Stepping properly into what someone else\'s ordinary day feels like' },
        { skill: 'Critical Thinking', where: 'Pushing past the surface difference to the reason underneath' },
        { skill: 'Communication', where: 'Having respectful conversations with people who live it' },
      ],
    },
    format: 'Activity Guide',
  },
  'local-language-mission': {
    opening:
      'Your kid uses a language they barely speak to do one real job, like buying fruit, ordering a snack or asking the way. They pick the mission, learn just the words it needs, rehearse with you as the shopkeeper, then do it for real with a real person. Being understood is the goal, not getting it perfect. Works for any language, anywhere you travel.',
    whatsIncluded: [
      'Five steps, from picking the mission to doing it with a real person',
      'The Mission ladder: greet, buy, ask, order, then chat',
      'Survival phrases, Listen for and When you\'re stuck cards',
      'A worked example: an ice cream at the tienda, and the surprise question',
      'Three levels per step, for any language, anywhere',
    ],
    skillTags: ['Languages', 'Communication', 'Confidence', 'Cultural Awareness', 'Listening'],
    insideTheLearning: {
      lead:
        'Your kid uses a language they barely speak to get one real thing done, with a real person who answers back. The mission is small on purpose so they can finish it, and every success becomes the next rung on the ladder. Being understood, not perfection, is what gets a shy kid talking.',
      skills: [
        { skill: 'Languages', where: 'Speaking and listening for a real job, not a drill' },
        { skill: 'Math', where: 'Numbers, prices and checking the change in another language' },
        { skill: 'Literacy', where: 'Sounds, spelling patterns and the words on signs and menus' },
        { skill: 'Cultural Awareness', where: 'How people here greet, talk and shop' },
        { skill: 'Confidence', where: 'Doing it for real, then going one rung higher' },
      ],
    },
    format: 'Project Guide',
  },
  'nature-geography-field-study': {
    opening:
      'Your kid picks one feature in the landscape where you are staying, like a volcano, a swamp or a mountain, and studies it like a field scientist. They ask one big why question, research it, go and see the evidence for themselves, then explain what they found.',
    whatsIncluded: [
      'Five steps, from spotting the feature to explaining it',
      'Read the landscape, Good why questions, Field notes and Ask the guide cards',
      'A worked example: why the crater lake on the Santa Ana volcano is green',
      'A field study page with their question, evidence and answer',
      'Three levels per step, for any landscape, anywhere',
    ],
    skillTags: ['Science', 'Geography', 'Observation', 'Research', 'Nature'],
    insideTheLearning: {
      lead:
        'Your kid turns a hike into fieldwork: one why question asked before you go, a little research, then evidence collected with their own eyes. They finish by explaining what they found and how the landscape shapes life for the people and animals there.',
      skills: [
        { skill: 'Science', where: 'What makes a landscape look the way it does' },
        { skill: 'Geography', where: 'Landforms, water and climate in a real place' },
        { skill: 'Research', where: 'Checking a guess against good sources and a local guide' },
        { skill: 'Observation', where: 'Collecting real evidence in the field' },
        { skill: 'Writing', where: 'Explaining it clearly to someone who was not there' },
      ],
    },
    format: 'Project Guide',
  },
  'people-stories-interview': {
    opening:
      'Interview the people you meet on your travels: shopkeepers, hosts, fellow travellers, kids in the park. Kids prepare thoughtful questions, listen carefully, and record stories that turn strangers into characters. Communication, empathy, and global perspective built through real conversations.',
    whatsIncluded: [
      'Interview project guide with question templates',
      'Active listening and note-taking techniques',
      'Story collection and recording prompts',
      'Ethical interviewing guidance for kids',
      'Reflection on what stories teach us',
    ],
    skillTags: ['Communication', 'Listening', 'Empathy', 'Writing', 'Interviewing'],
    insideTheLearning: {
      lead:
        'Your child interviews someone with a story worth recording and turns it into a coherent narrative. Talking to a person they do not know takes nerve. Really hearing the answer takes more. Then it has to be organised into something that reads properly.',
      skills: [
        { skill: 'Communication', where: 'Asking clear questions and expressing their own ideas clearly' },
        { skill: 'Listening', where: 'Actually hearing what is said, not just collecting quotes' },
        { skill: 'Empathy', where: 'Seeing the world through the eyes of the person in front of them' },
        { skill: 'Confidence', where: 'Getting past the shyness of approaching someone new' },
        { skill: 'Cultural Awareness', where: 'Understanding perspectives and ways of living unlike their own' },
      ],
    },
    format: 'Activity Guide',
  },
  'street-explorer-map-maker': {
    opening:
      'Walk a new neighbourhood and turn it into a hand-drawn map. Kids note landmarks, sketch streets, label points of interest, and create their own guide to the area. Spatial thinking, observation, and geography all in one walking project.',
    whatsIncluded: [
      'Map-making project guide for any neighbourhood',
      'Landmark identification and sketching prompts',
      'Street layout and orientation activities',
      'Points-of-interest labelling and storytelling',
      'Personal walking-guide creation',
    ],
    skillTags: ['Geography', 'Spatial Thinking', 'Observation', 'Art', 'Mapping'],
    insideTheLearning: {
      lead:
        'Your child maps their own neighbourhood by walking it and drawing it. Turning a street they know into an accurate flat drawing is harder than it sounds. Then comes the better question: why is it arranged this way and not some other way.',
      skills: [
        { skill: 'Observation', where: 'Noticing buildings, streets, landmarks, patterns and people they normally walk past' },
        { skill: 'Spatial Thinking', where: 'Translating a real three-dimensional place into a two-dimensional map' },
        { skill: 'Geography', where: 'Reading terrain, landmarks and human-made features, and how they connect' },
        { skill: 'Critical Thinking', where: 'Asking why the place is arranged the way it is' },
        { skill: 'Communication', where: 'Explaining the map through labels, a legend and written description' },
      ],
    },
    format: 'Activity Guide',
  },
  'transport-navigation-challenge': {
    opening:
      'Your kid works out how to get the family to a real place you want to reach while you travel. They find out how people get there, compare the options and the prices, plan each leg and help book it, then lead the family there on the day and handle whatever changes. Back where you are staying, they draw the whole route from memory.',
    whatsIncluded: [
      'Five steps, from finding the way in to leading the family there',
      'Ways to get there, Compare it, Read the route and When plans change cards',
      'A worked example: a river village reached only by boat',
      'A map of the trip drawn from memory, leg by leg',
      'Three levels per step, for any trip, anywhere',
    ],
    skillTags: ['Navigation', 'Geography', 'Planning', 'Problem-Solving', 'Math'],
    insideTheLearning: {
      lead:
        'Your kid works out how to reach a real place, compares the ways in and the prices, books it and leads the family there. When something changes on the way, the call is theirs. Holding the plan with the whole family waiting on you is independence you cannot teach from a chair.',
      skills: [
        { skill: 'Geography', where: 'Reading maps and seeing why a place is reached the way it is' },
        { skill: 'Math', where: 'Time, distance and what the trip costs for the whole family' },
        { skill: 'Reading', where: 'Timetables, booking confirmations and signs' },
        { skill: 'Problem-Solving', where: 'Deciding what to do when the rain comes or the bus is late' },
        { skill: 'Self-Direction', where: 'Leading every leg, and asking for help when they need it' },
      ],
    },
    format: 'Project Guide',
  },
  'travel-reflection-postcards': {
    opening:
      'Capture travel memories through hand-made postcards and reflective writing. Kids choose moments that mattered, sketch scenes, write personal notes, and turn experiences into keepsakes. Reflective writing and visual storytelling that makes every trip more meaningful.',
    whatsIncluded: [
      'Postcard-making templates and prompts',
      'Reflective writing exercises for travel memories',
      'Sketching prompts for meaningful moments',
      'Personal note writing for friends and family',
      'Keepsake building for trips of any length',
    ],
    skillTags: ['Reflection', 'Writing', 'Art', 'Storytelling', 'Memory'],
    insideTheLearning: {
      lead:
        'Your child turns what they actually noticed on a trip into postcards for real people. Writing for a specific reader sharpens everything, and the small format forces them to work out which detail matters most out of everything they saw.',
      skills: [
        { skill: 'Writing', where: 'Organising their thoughts into clear writing, with enough vivid detail to bring it alive' },
        { skill: 'Observation', where: 'Reviewing everything they noticed and choosing what is worth keeping' },
        { skill: 'Reflection', where: 'Working out what actually mattered and connecting it to what they learned' },
        { skill: 'Communication', where: 'Writing to a real person in their own voice, so the experience lands' },
      ],
    },
    format: 'Activity Guide',
  },
  'world-food-detective': {
    opening:
      'Your kid picks the dish people here eat most and investigates it like a detective. They taste it in a few places, trace where each ingredient comes from, learn to make it from a local cook, then make it again somewhere else and work out why it does not taste quite the same.',
    whatsIncluded: [
      'Five steps, from finding the dish to making it again in a new kitchen',
      'Find the dish, Taste notes, Trace it and Ask the cook cards',
      'A worked example: pupusas in El Salvador, from the corn mill to the griddle',
      'Their own version of the dish, and why it tasted different',
      'Three levels per step, for any dish, anywhere',
    ],
    skillTags: ['Cultural Awareness', 'Geography', 'Science', 'Cooking', 'Observation'],
    insideTheLearning: {
      lead:
        'Your kid investigates the dish people here eat most: they taste it in a few places, follow its ingredients back to the market and the mill, and learn it from someone who makes it every day. When their own version does not taste the same, working out why is the best detective work of all.',
      skills: [
        { skill: 'Social Studies', where: 'Why people here eat what they eat, and who taught the cook' },
        { skill: 'Science', where: 'How corn, heat and time change food' },
        { skill: 'Geography', where: 'What grows here, and where the rest comes from' },
        { skill: 'Math', where: 'Measuring, and what one serving costs here' },
        { skill: 'Observation', where: 'Noticing what each cook does differently' },
      ],
    },
    format: 'Project Guide',
  },
  'calm-down-toolkit': {
    opening:
      'Your kid finds out what actually settles their body when a big feeling floods in. They learn their early signs, test reset tools on a calm day, keep the ones that work for them, and turn them into a short plan they can reach for on their own.',
    whatsIncluded: [
      'Five steps, from spotting the early signs to version 2 of the plan',
      'Early signs, Reset tools, Rate it and What helps from you cards',
      'A worked example: music and singing to calm down in the car',
      'My calm-down plan, short enough to remember in a hard moment',
      'Three levels per step, so siblings can each make their own plan',
    ],
    skillTags: ['Self-Regulation', 'Emotional Awareness', 'Coping Skills', 'Self-Knowledge', 'Asking for Help'],
    insideTheLearning: {
      lead:
        'Your kid tests calm-down tools on a good day, so they already know what works when a hard moment comes. Siblings often need opposite things, music and movement for one, quiet and space for the other, and each kid ends up with a plan that fits them.',
      skills: [
        { skill: 'Self-Regulation', where: 'Using a tool to settle their own body' },
        { skill: 'Emotional Awareness', where: 'Catching the early signs of a big feeling' },
        { skill: 'Coping Skills', where: 'Testing tools and keeping the ones that work' },
        { skill: 'Self-Knowledge', where: 'Noticing what works for them, not for everyone' },
        { skill: 'Asking for Help', where: 'Telling you exactly what they need from you' },
      ],
    },
    format: 'Project Guide',
  },
  'big-feelings-lab': {
    opening:
      'Your kid learns to put the right name on a big feeling. They collect feeling words, find where each feeling shows up in the body, dig for the real feeling under words like tired or fine, size it and let it pass, then track a week of real moments on their own feelings map.',
    whatsIncluded: [
      'Five steps, from collecting feeling words to a week of real moments',
      'Feeling words, Body clues, Under the surface and Size it cards',
      'A worked example: "I\'m tired" before a new acting class turns out to be nervous',
      'My feelings map, to spot the feeling that shows up most and what comes before it',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Emotional Vocabulary', 'Emotional Awareness', 'Body Awareness', 'Self-Reflection', 'Mindfulness'],
    insideTheLearning: {
      lead:
        'Kids often say one feeling and mean another. "I\'m tired" can mean nervous, and "I don\'t care" can mean disappointed. Your kid learns to link a feeling to what their body is doing, give it the right name and know it is normal, which makes it much easier to ride out.',
      skills: [
        { skill: 'Emotional Vocabulary', where: 'Collecting precise words well past happy, sad and mad' },
        { skill: 'Emotional Awareness', where: 'Finding the real feeling under words like tired or fine' },
        { skill: 'Body Awareness', where: 'Mapping where each feeling shows up in the body' },
        { skill: 'Self-Reflection', where: 'Tracking a week of real moments and looking for patterns' },
        { skill: 'Mindfulness', where: 'Naming a feeling and letting it pass instead of acting on it' },
      ],
    },
    format: 'Project Guide',
  },
  'boredom-toolkit': {
    opening:
      'Your kid turns \'I\'m bored\' into a game, and you play too. A race to the first idea, the Empty Room Dare, the One Thing Challenge and the Pocket Challenge outside each end with a show-and-tell and a family vote. The winning ideas become a one-page Bored-day menu they can use anywhere, no screen needed.',
    whatsIncluded: [
      'Five rounds, from the race to the first idea to voting on the menu',
      'Game rules, Challenge rounds, Idea kinds, Read the scores and Keep it fresh cards',
      'A worked example: first ideas at 11, 7, 2 and 4 minutes, and the winning ideas',
      'My Bored-day menu, filled in and kept',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Self-Direction', 'Creativity', 'Presenting', 'Self-Knowledge', 'Independence'],
    insideTheLearning: {
      lead:
        'Boredom is the moment right before an idea. The game times how long that moment lasts for your kid, and which settings bring the ideas faster: an empty room, one single object, just their pockets. You play every round too, and the family vote turns the best ideas into a menu they own.',
      skills: [
        { skill: 'Self-Direction', where: 'Filling their own time, anywhere, without a screen' },
        { skill: 'Creativity', where: 'Turning one single object into many ideas' },
        { skill: 'Presenting', where: 'A one-minute show-and-tell of their best idea' },
        { skill: 'Self-Knowledge', where: 'Seeing which settings bring their ideas fastest' },
        { skill: 'Independence', where: 'Reaching for their own menu instead of asking you' },
      ],
    },
    format: 'Project Guide',
  },
  'frustration-tolerance-cards': {
    opening:
      '24 short challenges that are a little frustrating on purpose, each ending with one move your kid practises while the feeling is real. A stone tower that keeps falling, a knot that will not come right, a game where someone breaks the rules on purpose. Small safe doses, on a good day, done together.',
    whatsIncluded: [
      '24 challenge cards in five themes, from towers that fall to losing a game',
      'The 11 Moves, from Hands off and Slow breath to Ask kindly and Good game',
      'A worked example: rude words turned into "Can you show me again?"',
      'Three levels on every card, for ages 6 to 14',
      'Stones, string, cards, dice and a spoon. Nothing to buy.',
    ],
    skillTags: ['Frustration Tolerance', 'Emotional Regulation', 'Perseverance', 'Sportsmanship', 'Self-Control'],
    insideTheLearning: {
      lead:
        'You can\'t learn to handle frustration by hearing about it. Each card makes a small, safe dose of it on purpose, and ends with a move your kid practises while the feeling is real. You do the cards too, and use the moves out loud, so the whole family ends up with the same words for hard moments.',
      skills: [
        { skill: 'Frustration Tolerance', where: 'Staying with a tower, a knot or a puzzle that is not working yet' },
        { skill: 'Emotional Regulation', where: 'Using a named move, like Slow breath or Take a break, mid-feeling' },
        { skill: 'Perseverance', where: 'Starting over, or trying another way, instead of quitting' },
        { skill: 'Sportsmanship', where: 'Losing on luck, and saying good game and meaning it' },
        { skill: 'Self-Control', where: 'Naming a broken rule in a normal voice, and asking for help kindly' },
      ],
    },
    seo: {
      title: 'Frustration Tolerance Challenge Cards for Kids Ages 6-14',
      description:
        '24 hands-on frustration tolerance challenges with an emotional regulation move on every card. Practise staying calm mid-feeling, together at home. Low prep.',
    },
    format: 'Card Guide',
  },
  'disappointment-lab': {
    opening:
      'Your child sits through a small planned letdown, names the feeling, and tracks how long it takes to bounce back. They repeat it over weeks and watch their recovery time shrink. Resilience built on real reps, not pep talks.',
    whatsIncluded: [
      'Planned small-letdown scenarios to practise with',
      'Feeling-naming step (no fixing, no fleeing)',
      'Recovery-time tracker across multiple weeks',
      'Pattern spotting: what makes it shorter',
      'Version 2 reflection on what changed',
    ],
    skillTags: ['Resilience', 'Emotional Regulation', 'Growth Mindset'],
    insideTheLearning: {
      lead:
        'Your child practises not getting what they wanted, deliberately and in a low-stakes way. Sitting with the feeling instead of melting down, then finding out what helps them recover. Disappointment turns out to be survivable and temporary, which is a lot easier to learn before it matters.',
      skills: [
        { skill: 'Resilience', where: 'Learning that disappointment is survivable and does not last' },
        { skill: 'Emotional Regulation', where: 'Feeling something hard and recovering without it taking over' },
        { skill: 'Growth Mindset', where: 'Discovering what actually helps them bounce back, and using it next time' },
      ],
    },
    format: 'Project Guide',
  },
  'comeback-journal': {
    opening:
      'Your kid learns what to do after a letdown, like a lost game or a plan that fell through. They let it land, separate the facts from the story in their head, focus on their own game, set a personal goal for next time and keep a journal that shows how far they have come back.',
    whatsIncluded: [
      'Five steps, from letting it land to keeping the journal for a season',
      'Let it land, Facts or story?, My game and Personal goal cards',
      'A worked example: a basketball team that lost almost every game',
      'My comeback page, including how many days each letdown lasted',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Resilience', 'Growth Mindset', 'Self-Reflection', 'Goal Setting', 'Emotional Regulation'],
    insideTheLearning: {
      lead:
        'After a letdown, the result is often out of their hands. Your kid learns to let the disappointment land, trade the story in their head for the facts, and put their energy into their own game with a small personal goal. Over a season, the journal shows them their letdowns getting shorter.',
      skills: [
        { skill: 'Resilience', where: 'Coming back after a lost game, a flop or a plan that fell through' },
        { skill: 'Growth Mindset', where: 'Seeing a letdown as information about what to work on next' },
        { skill: 'Self-Reflection', where: 'Separating the facts from the story in their head' },
        { skill: 'Goal Setting', where: 'Small, countable personal goals about their own game' },
        { skill: 'Emotional Regulation', where: 'Letting disappointment land, then watching it fade faster over time' },
      ],
    },
    format: 'Project Guide',
  },
  'hard-thing-challenge': {
    opening:
      'Your kid picks one hard thing they cannot do yet and works at it for a whole stretch, like a month or a summer. They set a finish line and checkpoints, practise in small pieces, get through the messy middle where most people quit, and learn the difference between skipping one part and quitting the goal.',
    whatsIncluded: [
      'Five steps, from picking the hard thing to looking back at the finish',
      'Pick it, Finish line, Messy middle and Skip, pause, change or quit? cards',
      'A worked example: black mountain bike trails by the end of summer',
      'A log of hard days and what helped, read back at the finish',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Perseverance', 'Goal Setting', 'Resilience', 'Self-Knowledge', 'Planning'],
    insideTheLearning: {
      lead:
        'Every hard thing has a messy middle: a fall, a bad week, a day they are more scared than before. Your kid learns to expect it, step back to what feels solid, and keep going. They also learn that skipping one part on one day is not the same as quitting the whole goal.',
      skills: [
        { skill: 'Perseverance', where: 'Staying with one goal for weeks, through the messy middle' },
        { skill: 'Goal Setting', where: 'A clear finish line, a date and three checkpoints' },
        { skill: 'Resilience', where: 'Rebuilding confidence after a fall or a bad week' },
        { skill: 'Self-Knowledge', where: 'Knowing when to skip, pause, change or push' },
        { skill: 'Planning', where: 'Breaking a big goal into small pieces to practise' },
      ],
    },
    format: 'Project Guide',
  },
  'repair-conversation': {
    opening:
      'Your child practises what to actually do after they hurt someone: own it, skip the excuses, ask what would help, and follow through. They rehearse a real recent moment and run the conversation for real. The social skill nobody teaches but everyone needs.',
    whatsIncluded: [
      '4-step repair script (own it, no excuses, ask, follow through)',
      'Real recent moment selection',
      'Rehearsal step with parent role-play',
      'Run-it-for-real conversation step',
      'Version 2 reflection on what shifted',
    ],
    skillTags: ['Social Skills', 'Empathy', 'Communication'],
    insideTheLearning: {
      lead:
        'Your child learns to actually repair something they broke with a person. The key move is separating what they meant from the impact it had, and owning the second without softening it. An apology that lands is a skill most adults never quite get.',
      skills: [
        { skill: 'Social Skills', where: 'Owning the hurt without softening it or shifting the blame' },
        { skill: 'Empathy', where: 'Noticing the impact of what they did, separately from what they intended' },
        { skill: 'Communication', where: 'Saying hard things clearly, then listening to what is actually needed' },
      ],
    },
    format: 'Project Guide',
  },
  'kindness-missions': {
    opening:
      'Your kid finds out that kindness in public often comes down to going first. On real outings they spot small chances to help, count how many people saw the same chance and walked on, practise moving within five seconds and make real offers, with you right there. Two weeks later, they check which moves have become habits.',
    whatsIncluded: [
      'Five steps, from spotting the chances to the two-week habit check',
      'Where to look, Walk-past tally, Go first safely, Five-second move, Offer and answer and Habit check cards',
      'A worked example: giving a seat to an older man on the city bus',
      'Safety built in: a parent always nearby, public places only',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Kindness', 'Courage', 'Social Awareness', 'Empathy', 'Habits'],
    insideTheLearning: {
      lead:
        'When lots of people see someone who needs a hand, each one tends to wait for somebody else. Psychologists call it the bystander effect. Your kid counts it happening on real outings, then practises the five seconds that make the difference: going first, offering politely and taking a no thanks with a smile.',
      skills: [
        { skill: 'Kindness', where: 'Holding doors, giving seats, handing back what was dropped' },
        { skill: 'Courage', where: 'Moving first when nobody else does' },
        { skill: 'Social Awareness', where: 'Spotting who needs a hand in a crowd' },
        { skill: 'Empathy', where: 'Offering, then accepting the answer' },
        { skill: 'Habits', where: 'Going first without thinking, two weeks later' },
      ],
    },
    format: 'Project Guide',
  },
  'reading-the-room': {
    opening:
      'Your kid learns to notice how the people and places around them are doing. They spot clues in faces, voices and rooms, guess the mood, check it with one kind question, match their voice and energy to it, and then do something about it, like taking over dinner when a parent is sick.',
    whatsIncluded: [
      'Five steps, from spotting the clues to acting on what they notice',
      'People clues, Room clues, Check it and Match it cards',
      'A worked example: noticing a parent was sick and taking over dinner',
      'Ways to match the room, from a museum voice to a sick-day voice',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Social Awareness', 'Empathy', 'Observation', 'Communication', 'Kindness'],
    insideTheLearning: {
      lead:
        'Reading the room has three parts: noticing the clues, checking what they mean and doing something about it. Most kids stop at noticing. Your kid practises all three, from lowering their voice in a quiet place to asking if someone is okay and stepping in to help.',
      skills: [
        { skill: 'Social Awareness', where: 'Spotting clues in faces, voices and the room itself' },
        { skill: 'Empathy', where: 'Guessing how someone else is doing, then checking' },
        { skill: 'Observation', where: 'Clues first, guesses second' },
        { skill: 'Communication', where: 'One short, kind question instead of a guess' },
        { skill: 'Kindness', where: 'Doing something about what they notice, like taking over a job' },
      ],
    },
    format: 'Project Guide',
  },
  'conflict-fix': {
    opening:
      'Your kids learn to fix a fight, not just end it. They cool down first, tell what happened without blame, own their own part, hear the other side and agree on a fix, so the same argument about whose turn it is does not come back tomorrow.',
    whatsIncluded: [
      'Five steps, from cooling down to a fix you check a few days later',
      'Cool down, Tell it, Own it and Hear it cards',
      'A worked example: a sibling fight over whose turn it is for the dishes',
      'Our fix page, for the repair and the plan for next time',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Conflict Resolution', 'Communication', 'Accountability', 'Active Listening', 'Problem-Solving'],
    insideTheLearning: {
      lead:
        'Space and a hug can end a fight, but the same fight often comes back the next day. Your kids learn to cool down first, own their own part without a but, repeat the other side until it is right, and agree on a fix for the real problem, like whose turn it is.',
      skills: [
        { skill: 'Conflict Resolution', where: 'Working through a real fight in five steps, from cool-down to fix' },
        { skill: 'Communication', where: 'Telling what happened with facts, a feeling and what they wanted' },
        { skill: 'Accountability', where: 'Naming their own part and saying sorry for it, with no but' },
        { skill: 'Active Listening', where: 'Repeating the other side until they hear yes, that is it' },
        { skill: 'Problem-Solving', where: 'Agreeing on a fix and checking it a few days later' },
      ],
    },
    format: 'Project Guide',
  },
  'solo-mission': {
    opening:
      'Your kid takes on real-world things they have never done without you, like paying at a store, taking the city bus or walking home. They prepare what to say and do, practise once together, then go and level up one small step at a time, at their own pace.',
    whatsIncluded: [
      'Five steps, from picking the mission to levelling up',
      'Solo ideas, Prepare it, Practise and Stages cards',
      'A worked example: a first city bus ride at 10, with her brother',
      'My solo mission log, including a place to write not yet',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Independence', 'Confidence', 'Preparation', 'Communication', 'Self-Knowledge'],
    insideTheLearning: {
      lead:
        'Independence grows in levels: with a grown-up beside them, then nearby, then with a sibling or friend, then alone. Your kid prepares each mission, practises it once with you, then goes, and learns that nervous before and proud after is normal. Staying at a level until it feels right is part of the plan.',
      skills: [
        { skill: 'Independence', where: 'Real missions like paying at a store or taking the bus without a grown-up' },
        { skill: 'Confidence', where: 'Going nervous, coming back proud, then doing it again' },
        { skill: 'Preparation', where: 'A script, a route and a plan for what if something goes wrong' },
        { skill: 'Communication', where: 'Ordering, asking and explaining clearly to adults they do not know' },
        { skill: 'Self-Knowledge', where: 'Deciding when they are ready for the next level, or not yet' },
      ],
    },
    format: 'Project Guide',
  },
  'worry-sorter': {
    opening:
      'Your kid learns that most worries are two things stuck together: a part they cannot change and a part they can. They get their worries out, pin down the real one, sort theirs from the rest, plan their part, then check back afterwards to see what really happened.',
    whatsIncluded: [
      'Five steps, from getting the worries out to checking what really happened',
      'Pin it down, Mine or not mine, My part and Set it down cards',
      'A worked example: scared to fall on the way down a lighthouse',
      'My worry check, to compare the worry with what happened',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Coping Skills', 'Emotional Regulation', 'Problem-Solving', 'Planning', 'Resilience'],
    insideTheLearning: {
      lead:
        'A worry feels like one big thing. Your kid learns to split it: the part nobody can change, like how high a lighthouse is, and the part they can, like holding the rail and going slowly. Doing their part, and checking back on what really happened, makes the next worry smaller.',
      skills: [
        { skill: 'Coping Skills', where: 'Setting down the part of a worry they cannot change' },
        { skill: 'Emotional Regulation', where: 'Turning a spinning worry into one exact, named fear' },
        { skill: 'Problem-Solving', where: 'Sorting what is theirs from what is not' },
        { skill: 'Planning', where: 'Picking one small action to do before or during the hard moment' },
        { skill: 'Resilience', where: 'Checking back on worries that turned out fine' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // FREE-GUIDE FULL VERSIONS
  // ═══════════════════════════════════════════════════════════════════
  'square-foot-safari': {
    opening:
      'Your child marks off one small square of ground and studies it like a real field scientist. They observe closely, dig into the layers, keep field notes, and return across seasons to track what changed. Real-world STEM science, done in your own backyard. Scientists call it a quadrat study.',
    whatsIncluded: [
      'Mark off a real one-foot study square',
      'Slow observation: notice what most people walk past',
      'Hands-on investigation of every layer, top to soil',
      'Keep real field notes and sketches',
      'Return across seasons to compare and track change',
    ],
    skillTags: ['STEM', 'Science', 'Observation', 'Nature', 'Field Notes'],
    insideTheLearning: {
      lead:
        'Your child marks out one square foot of ground and stays with it. Sampling, counting, recording and comparing, which is exactly how real field studies work. The discovery is that ordinary ground is full of life if you look long enough.',
      skills: [
        { skill: 'STEM', where: 'Sampling, counting, recording and comparing, the way field studies actually run' },
        { skill: 'Science', where: 'Running a real survey method rather than a nature walk' },
        { skill: 'Observation', where: 'Noticing small detail instead of skimming past it' },
        { skill: 'Nature', where: 'Finding out that ordinary ground is crowded with living things' },
        { skill: 'Field Notes', where: 'Recording what they find accurately enough to compare later' },
      ],
    },
    format: 'Activity Guide',
  },
  'snack-mission': {
    opening:
      'Your child takes a real budget, a real store, and a real mission, then does the maths that decides what comes home. They plan, track a running total, make trade-offs, and count the change. Real-world STEM maths that sticks, because the numbers point at something they care about.',
    whatsIncluded: [
      'A real budget and a real shopping mission',
      'Plan and estimate prices before you go',
      'Track a running total in the store',
      'Make real trade-offs when it does not all fit',
      'Check out, count the change, and review',
      'A Shopper\'s Toolkit: rounding as you go, counting change, and what to do when it won\'t all fit',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Budgeting', 'Decision-Making'],
    insideTheLearning: {
      lead:
        'Your child gets twenty dollars and a real shop. Mental maths on the fly with a genuine reason to get it right, because going over means putting something back. Then they notice the same dollar buys wildly different amounts depending on what they pick.',
      skills: [
        { skill: 'STEM', where: 'Estimating, checking and adjusting against a hard constraint' },
        { skill: 'Real-World Math', where: 'Adding, estimating and rounding in their head while walking the aisles' },
        { skill: 'Budgeting', where: 'Matching what they want against what they have' },
        { skill: 'Decision-Making', where: 'Trading one thing for another when it will not all fit' },
      ],
    },
    format: 'Activity Guide',
  },
  'household-orchestra': {
    opening:
      'Your child builds a piece of music from five household objects. No instruments, no lessons. They find every sound each object can make, sort them high to low, build a steady beat with layers on top, shape it into a piece with a beginning and an end, then perform it for the family. Real creativity, with the science of pitch built in.',
    whatsIncluded: [
      '5 steps from five objects to a live performance',
      'Instrument ideas from around the house',
      'High or low: why some things sound higher',
      'A rhythm builder with beats, layers and rests',
      'Piece shapes to give the music a beginning and an end',
    ],
    skillTags: ['Creativity', 'Science of Sound', 'Rhythm', 'Composition', 'Music'],
    insideTheLearning: {
      lead:
        'Your child turns five household objects into instruments, finds out why some sound high and others low, and shapes the sounds into a piece they perform. Rhythm is maths you feel rather than calculate.',
      skills: [
        { skill: 'Creativity', where: 'Making instruments and music out of nothing' },
        { skill: 'Science of Sound', where: 'Finding out why bigger, looser things sound lower and smaller, tighter things higher' },
        { skill: 'Rhythm', where: 'The maths hiding inside music, felt rather than worked out on paper' },
        { skill: 'Music', where: 'Building something that genuinely makes sound and learning to play it' },
        { skill: 'Confidence', where: 'Performing something of their own in front of other people' },
      ],
    },
    format: 'Activity Guide',
  },
  'three-ais-one-question': {
    opening:
      'Your child asks the same question to three different AI tools, compares the answers, and figures out where the AI is bluffing. Done together at the keyboard. The single most important AI skill a kid can learn: how to use it without being fooled by it.',
    whatsIncluded: [
      'Pick a question with a real, checkable answer',
      'Ask three AI tools the exact same thing',
      'Compare where they agree and disagree',
      'Fact-check and catch the AI bluffing',
      'Form your own answer you can actually trust',
    ],
    skillTags: ['Critical Thinking', 'AI Literacy', 'Fact-Checking', 'Skepticism'],
    insideTheLearning: {
      lead:
        'Your child asks three different AIs the same question and lines up the answers. They disagree, which is the whole lesson. Confident does not mean correct, and the fix is verifying against the real world rather than picking whichever sounded surest.',
      skills: [
        { skill: 'Critical Thinking', where: 'Comparing sources instead of trusting the first answer they see' },
        { skill: 'AI Literacy', where: 'Understanding that an AI predicts words, and confidence is not accuracy' },
        { skill: 'Fact-Checking', where: 'Verifying a claim against the real world' },
        { skill: 'Skepticism', where: 'Building the instinct to ask how do we know' },
      ],
    },
    format: 'Activity Guide',
  },
  'complaint-to-product': {
    opening:
      'Your child designs a product for someone else, not just for themselves. They collect complaints from real people, find the one that keeps coming up and build a rough model from cardboard. Then they watch the people who complained try it without explaining, fix what went wrong and find out if anyone would really choose it.',
    whatsIncluded: [
      'A 5-step guide from collecting complaints to a real yes',
      'A worked example that shows why listening beats inventing alone',
      'Listening questions card and Spot the pattern card',
      'Make it real card and Test it card',
      'The real test: would someone pay for it or swap it for what they use now',
    ],
    skillTags: ['Entrepreneurship', 'Design Thinking', 'Listening', 'Prototyping', 'Empathy'],
    insideTheLearning: {
      lead:
        'Your child learns that a good product starts with someone else. They listen for the complaint that keeps coming up, build something rough enough to test and watch real people use it before deciding what to change.',
      skills: [
        { skill: 'Communication', where: 'Asking open questions and writing down exact words' },
        { skill: 'Critical Thinking', where: 'Finding one pattern in many different complaints' },
        { skill: 'Creativity', where: 'Inventing a fix and building a cardboard model' },
        { skill: 'Science', where: 'Watching people test it and changing what failed' },
        { skill: 'Empathy', where: 'Designing for someone else and asking for an honest yes' },
      ],
    },
    format: 'Project Guide',
  },
  'two-minute-story': {
    opening:
      'Your child takes a real moment from their own life and learns to tell it as a clear, gripping story in two minutes. They find the shape, cut it to the bone, and tell it for real.',
    whatsIncluded: [
      'Find a true story worth telling',
      'Shape it: beginning, turn, and point',
      'Cut it to a tight two minutes',
      'Practise delivery, pace, and a strong opening',
      'Tell it for real to an audience',
    ],
    skillTags: ['Storytelling', 'Public Speaking', 'Communication', 'Confidence'],
    insideTheLearning: {
      lead:
        'Your child shapes something that really happened into a story worth listening to in two minutes. The limit is the teacher. Saying what matters and cutting everything else is the heart of good communication, and it is much harder than talking for ten.',
      skills: [
        { skill: 'Storytelling', where: 'Shaping real life into something someone would want to hear' },
        { skill: 'Communication', where: 'Saying what matters and cutting what does not' },
        { skill: 'Public Speaking', where: 'Talking to an audience with confidence, which most adults still avoid' },
        { skill: 'Confidence', where: 'Telling it to the whole table and finding out they can hold a room' },
      ],
    },
    format: 'Activity Guide',
  },
  'plan-a-mini-adventure': {
    opening:
      'Your child plans a real two-hour family outing from start to finish, and the family actually goes. They choose it, work out the details, make the plan, lead the day, and look back on it. Real ownership of a real decision.',
    whatsIncluded: [
      'Choose a real outing within set limits',
      'Work out travel, timing, cost, and weather',
      'Build a packing list and a schedule',
      'Lead the family through the day',
      'Look back and improve the next one',
    ],
    skillTags: ['Planning', 'Organization', 'Ownership', 'Executive Function'],
    insideTheLearning: {
      lead:
        'Your child plans a real outing for the family and then the family actually goes. Everything has to be held at once: what, when, where, and what is needed. And people are counting on it, which is a very different feeling from planning something hypothetical.',
      skills: [
        { skill: 'Planning', where: 'Thinking through every step of something before it happens' },
        { skill: 'Organization', where: 'Holding what, when, where and what is needed all at the same time' },
        { skill: 'Ownership', where: 'Carrying a real thing from idea to finish with the family depending on it' },
        { skill: 'Executive Function', where: 'The plan-ahead and follow-through muscle that schoolwork rarely builds' },
      ],
    },
    format: 'Project Guide',
  },

  // ═══════════════════════════════════════════════════════════════════
  // DEBUNDLED SEASONAL-PACK ACTIVITIES
  // ═══════════════════════════════════════════════════════════════════
  'decomposition-detective': {
    opening:
      'Your child builds a jar of leaves and soil, sets it outside, and turns detective on a slow mystery: what is quietly breaking this down, and why? They predict, observe over weeks, meet the decomposers, and run a real fair test. Hands-on STEM science and patience, learned in the backyard.',
    whatsIncluded: [
      'Build a decomposition time capsule from a jar, leaves, and soil',
      'Predict what rots and what does not',
      'Weeks of real observation, drawn and described',
      'Meet the decomposers: the science of who breaks it down',
      'Run a fair test comparing two conditions',
    ],
    skillTags: ['STEM', 'Science', 'Observation', 'Patience', 'Cause & Effect'],
    insideTheLearning: {
      lead:
        'Your child watches things rot, on purpose, over weeks. Slow science is the hard kind because nothing happens fast enough to be exciting. They record the small changes, and link moisture, air and the tiny decomposers to what they are seeing.',
      skills: [
        { skill: 'STEM', where: 'Running a long observation properly and recording it week after week' },
        { skill: 'Science', where: 'Learning what decomposers actually do and why it matters' },
        { skill: 'Observation', where: 'Catching the small changes, not just the obvious ones' },
        { skill: 'Patience', where: 'Sticking with something that takes weeks to show a result' },
        { skill: 'Cause & Effect', where: 'Linking moisture, air and organisms to the rate things break down' },
      ],
    },
    format: 'Project Guide',
  },
  'seed-travelers': {
    opening:
      'Your child collects seeds and pods and cracks the mystery of how each one travels: some fly, some float, some hitch a ride. They sort, test, and rank the travellers, then design the ultimate seed. Hands-on STEM science that turns a handful of seeds into a lesson on how nature engineers survival.',
    whatsIncluded: [
      'Collect and examine different seeds and pods',
      'Predict and sort by how each one travels',
      'Real drop, float, and stick tests',
      'Rank the travellers and their trade-offs',
      'Design an original seed and explain its weakness',
    ],
    skillTags: ['STEM', 'Science', 'Classification', 'Prediction', 'Adaptation'],
    insideTheLearning: {
      lead:
        'Your child collects seeds and works out how each one travels, from its shape alone. Wind, water, hitching a ride on an animal. They sort by what a seed is built to do rather than what it looks like, then test whether they were right.',
      skills: [
        { skill: 'STEM', where: 'Predicting from structure, then running a hands-on test to check' },
        { skill: 'Science', where: 'Understanding seed dispersal as a real mechanism' },
        { skill: 'Classification', where: 'Sorting by a meaningful difference rather than by appearance' },
        { skill: 'Prediction', where: 'Guessing how a seed travels, then proving or correcting it' },
        { skill: 'Adaptation', where: 'Reading the shape of a thing closely enough to see what it is built for' },
      ],
    },
    format: 'Activity Guide',
  },
  'camouflage-challenge': {
    opening:
      'Your child hides natural objects in plain sight, times how hard they are to find, and works out the real rules of camouflage, the survival trick animals use every day. Part hiding game, part real experiment, ending with a rule they proved themselves and a hunt for camouflage in the wild.',
    whatsIncluded: [
      'Hide natural objects in plain sight',
      'A timed finding test that turns the game into data',
      'A fair test of the same object on two backgrounds',
      'Build a camouflage rule from evidence',
      'Hunt for real camouflaged creatures outside',
    ],
    skillTags: ['STEM', 'Science', 'Observation', 'Adaptation', 'Evidence'],
    insideTheLearning: {
      lead:
        'Your child hides objects against different backgrounds and works out the rule for what disappears. Change one thing, the background, and see what changes. By the end they have built a rule from evidence they gathered, which is what animals have been relying on all along.',
      skills: [
        { skill: 'STEM', where: 'Running a fair test by changing one variable and holding the rest steady' },
        { skill: 'Science', where: 'Understanding a real survival mechanism rather than being told about it' },
        { skill: 'Observation', where: 'Training their eyes to catch pattern, colour and texture' },
        { skill: 'Adaptation', where: 'Seeing why an animal\'s colouring is not decoration but survival' },
        { skill: 'Evidence', where: 'Building a rule from what they actually tested, not what they guessed' },
      ],
    },
    format: 'Activity Guide',
  },
  'nature-data-tracker': {
    opening:
      'Your child picks one thing in nature that changes day to day (the temperature, the rain or the sunset time) and tracks it for one to two weeks. They build a jar rain gauge, guess before every reading, work out the daily changes, chart the numbers and use averages to find the real trend. Then they predict tomorrow and race a weather app. Real-world STEM maths, done with a jar and a notebook.',
    whatsIncluded: [
      'Pick what to track and build a jar rain gauge',
      'Guess, check and record every day',
      'Work out the daily changes, ups and downs',
      'Chart it and use averages to find the trend',
      'Predict tomorrow and race the weather app',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Data', 'Pattern Recognition', 'Prediction'],
    insideTheLearning: {
      lead:
        'Your child records real measurements outside, day after day, and then finds the trend hiding inside a plain row of numbers. Once they can see the pattern, they predict the next reading and check whether they were right. That loop is what science actually is.',
      skills: [
        { skill: 'STEM', where: 'Running a proper data collection over time, then testing a prediction against it' },
        { skill: 'Real-World Math', where: 'Comparing numbers and working out the exact difference between two days' },
        { skill: 'Data', where: 'Recording real measurements accurately enough to be worth analysing' },
        { skill: 'Pattern Recognition', where: 'Seeing the trend hidden inside an ordinary row of numbers' },
        { skill: 'Prediction', where: 'Using the pattern to make a reasoned guess, then finding out' },
      ],
    },
    format: 'Project Guide',
  },
  'grow-it-eat-it': {
    opening:
      'Your child plants something they can actually eat, tends it from seed to plate, and eats the thing they grew. Along the way they pick up responsibility, plant science, and the patience of caring for a living thing every day. Hands-on STEM science that turns a pot of radishes into real food and a real sense of I grew that.',
    whatsIncluded: [
      'Choose and plant a fast-growing edible',
      'Set up a growing spot and a daily care routine',
      'Track how it grows, week by week',
      'Spot droops and yellow leaves and fix them',
      'Harvest and eat what they grew',
    ],
    skillTags: ['STEM', 'Science', 'Responsibility', 'Patience', 'Observation'],
    insideTheLearning: {
      lead:
        'Your child grows food and then eats it, which takes weeks and cannot be rushed. Something living depends on them every day, not only on the days they feel like it. When one of seed, water, light or soil is missing, the plant tells them.',
      skills: [
        { skill: 'STEM', where: 'Watching how the variables interact and what happens when one is missing' },
        { skill: 'Science', where: 'Seeing first-hand how a seed, water, light and soil turn into food' },
        { skill: 'Responsibility', where: 'Taking full charge of a living thing that depends on them daily' },
        { skill: 'Patience', where: 'Sticking with something that pays off slowly' },
        { skill: 'Observation', where: 'Tracking the growth and noticing what the plant is telling them' },
      ],
    },
    format: 'Project Guide',
  },
  'kitchen-science-lab': {
    opening:
      'Your child solves a real chemistry mystery in the kitchen: five white powders that look almost the same. They make a colour-changing juice from red cabbage, run fair tests with water and vinegar, build a results table, then identify a secret powder you hand them, ruling suspects out one test at a time. Hands-on STEM science that teaches kids to think with evidence, not guesses.',
    whatsIncluded: [
      '5 steps from five suspects to a solved mystery',
      'Make a colour-changing juice from red cabbage',
      'A fair-test results table for five powders',
      'A clue key for ruling suspects out',
      'A real payoff: test whether the baking powder and baking soda in your cupboard still work',
      'Question ideas for their own experiment',
    ],
    skillTags: ['STEM', 'Science', 'Scientific Method', 'Prediction', 'Chemistry'],
    // Dec 8 2026: "kitchen science lab" at pos 9 with 0 clicks; the category suffix didn't match the search.
    seo: {
      title: 'Kitchen Science Lab for Kids: Mystery Powder Test, 6-14',
      description:
        'The guide your family follows to identify a mystery white powder with cabbage juice, fair tests and a results table. Kitchen science for ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child identifies a mystery powder with evidence, not guesses: an indicator they made themselves, a fair-test results table, and tests chosen for what they rule out. That is the actual scientific method, not a demonstration of it.',
      skills: [
        { skill: 'Logic', where: 'Ruling suspects out, test by test, until only one is left' },
        { skill: 'Science', where: 'Predicting, testing, observing and concluding for real' },
        { skill: 'Scientific Method', where: 'Following the process properly, including when the result is not what they wanted' },
        { skill: 'Prediction', where: 'Committing to what they think will happen before finding out' },
        { skill: 'Chemistry', where: 'Watching reactions happen with ingredients they know' },
      ],
    },
    format: 'Activity Guide',
  },
  'probability-lab': {
    opening:
      'Your child builds a carnival game, works out the real odds of winning it, then sets a price and prize so the house comes out ahead. They test the maths against real games played and discover why every prize wall and scratch ticket is built to win slowly. Real-world STEM maths that turns probability into a game they can feel.',
    whatsIncluded: [
      '5 steps from a first guess to counting the till',
      'Build a carnival game: a paper-plate spinner, cups or dice',
      'Count the odds, then test them over 40 plays',
      'Set a price and prize so the house wins, but players still win sometimes',
      'An odds toolkit, plus where the trick hides: claw machines, prize walls, scratch tickets',
    ],
    skillTags: ['STEM', 'Real-World Math', 'Probability', 'Expected Value', 'Healthy Skepticism'],
    // Dec 8 2026: template snippet was cut mid-word; "probability lab" sits at pos 8 with 0 clicks.
    seo: {
      title: 'The Probability Lab: Carnival Game Math for Kids, Ages 6-14',
      description:
        'The guide your family follows to build a carnival game, work out the odds of winning and see why the house always wins. Real-world math for ages 6 to 14.',
    },
    insideTheLearning: {
      lead:
        'Your child builds carnival-style games and works out the odds behind them. How likely something is when you calculate it, versus how likely it feels, are rarely the same number. Then they find where the profit hides in the gap between price in and prize out.',
      skills: [
        { skill: 'STEM', where: 'Predicting the odds, then running enough trials to test the prediction' },
        { skill: 'Real-World Math', where: 'Money maths on price in against prize out' },
        { skill: 'Probability', where: 'Working out how likely something actually is rather than how likely it seems' },
        { skill: 'Expected Value', where: 'Finding where the profit hides in the gap between cost and payout' },
        { skill: 'Healthy Skepticism', where: 'Seeing exactly how a game can be built to beat the player' },
      ],
    },
    format: 'Activity Guide',
  },
  'secret-code-lab': {
    opening:
      'Your child learns to make and crack real codes. They break an easy one, find out how a key works, invent their own and fill in a code page, then crack a message with no key using the same clues real codebreakers use. To finish, they swap coded notes with someone for a week and see how the same idea keeps passwords and messages safe.',
    whatsIncluded: [
      'A 5-step guide from a first easy code to keeping a secret for a week',
      'A worked example that shows how a rule and a key turn a message into code',
      'Starter codes card and Stronger codes card',
      'Crack-in clues card and Real secrets card',
      'My code page to fill in for the code they invent',
    ],
    skillTags: ['STEM', 'Logic', 'Pattern Recognition', 'Cryptography', 'Digital Safety'],
    insideTheLearning: {
      lead:
        'Your child learns that every code is a rule and a key, easy with the key and hard without it. A shift code is counting in disguise, and breaking one with no key leans on which letters show up most. Along the way they find out why a password is a key that only they should have.',
      skills: [
        { skill: 'STEM', where: 'Shifting letters by a number and counting which ones show up most' },
        { skill: 'Logic', where: 'Testing a guess and working out what else has to be true' },
        { skill: 'Pattern Recognition', where: 'Spotting short words, doubles and the rule hidden in a jumble' },
        { skill: 'Cryptography', where: 'Inventing a code that holds up and finding the slip when it does not' },
        { skill: 'Digital Safety', where: 'Seeing how passwords and web locks use the same idea as their code' },
      ],
    },
    format: 'Project Guide',
  },
  'body-owners-manual': {
    opening:
      'Your child writes the owner manual for the one machine they use every day: their own body. They find their pulse, push their heart and time how fast it comes back, find the edges of their senses and catch a falling ruler to measure their reaction time. Then they write it all up with their real numbers, ready to retest next month.',
    whatsIncluded: [
      'A 5-step guide from a first pulse to a finished body manual',
      'A worked example that turns one reading into a real experiment',
      'Engine tests card and Sensor tests card',
      'Control centre tests card and Quirks and bests card',
      'My specs page for their own numbers',
    ],
    skillTags: ['STEM', 'Science', 'Measurement', 'Body Literacy', 'Data'],
    insideTheLearning: {
      lead:
        'Your child learns that a reading on its own is just a number. Take it, change one thing and take it again, and now they know something about how their body works. They are the scientist and the subject, and every number in the manual is theirs.',
      skills: [
        { skill: 'STEM', where: 'Running a fair test on themselves and changing one thing at a time' },
        { skill: 'Science', where: 'Seeing the heart speed up and recover, and finding where each sense runs out' },
        { skill: 'Measurement', where: 'Timing a pulse, counting breaths and reading a falling ruler' },
        { skill: 'Body Literacy', where: 'Knowing their own resting heart rate, recovery time and quirks' },
        { skill: 'Data', where: 'Taking three readings, keeping the middle one and comparing before and after' },
      ],
    },
    format: 'Project Guide',
  },
  'family-history-detective': {
    opening:
      'Your child interviews the oldest person they can talk to and uncovers the real family stories nobody has written down. They build a timeline, sketch a family tree, and turn one memory into a story worth keeping. Real interviewing, active listening, and storytelling, plus a connection across generations that most kids never get.',
    whatsIncluded: [
      'Choose and interview an older relative',
      'Prepare open questions that unlock stories',
      'Dig past the facts to the real memories',
      'Build a family timeline and tree',
      'Write up one story and share it',
    ],
    skillTags: ['Interviewing', 'Active Listening', 'Storytelling', 'Writing', 'History'],
    insideTheLearning: {
      lead:
        'Your child interviews the family and turns rambling memories into stories worth reading. Real questions, then following the answer rather than the list. The discovery is usually that the people around them have far more in them than anyone mentioned.',
      skills: [
        { skill: 'Interviewing', where: 'Asking real questions and following where the answers actually go' },
        { skill: 'Active Listening', where: 'Hearing what was said, and asking the next question because of it' },
        { skill: 'Storytelling', where: 'Turning a wandering memory into something with shape' },
        { skill: 'Writing', where: 'Getting it down so it reads well and survives' },
        { skill: 'History', where: 'Connecting across generations and finding history in their own family' },
      ],
    },
    format: 'Project Guide',
  },
  'teach-it-to-learn-it': {
    opening:
      'Your child takes a skill they already know, a card trick, a recipe, a soccer move, breaks it into teachable steps, plans a real lesson, and teaches it to someone for real. Then they check if it landed and teach it better. The old truth in action: you never understand something as well as when you have to teach it.',
    whatsIncluded: [
      'Pick a skill they already know well',
      'Break it into clear, teachable steps',
      'Plan a real lesson with a hook and practice',
      'Teach it to a live student',
      'Check it landed, then teach it better',
    ],
    skillTags: ['Teaching', 'Public Speaking', 'Structuring Ideas', 'Communication', 'Metacognition'],
    insideTheLearning: {
      lead:
        'Your child teaches someone else something they can already do. Turning an automatic skill into clear ordered steps is where they discover the gaps in their own understanding. You do not really know a thing until you have had to teach it.',
      skills: [
        { skill: 'Teaching', where: 'Turning something automatic into clear steps another person can follow' },
        { skill: 'Structuring Ideas', where: 'Breaking a whole skill into an order that builds' },
        { skill: 'Public Speaking', where: 'Leading a lesson and holding one listener\'s attention start to finish' },
        { skill: 'Communication', where: 'Adjusting the explanation when the person in front of them is lost' },
        { skill: 'Metacognition', where: 'Understanding how they themselves learned it in the first place' },
      ],
    },
    format: 'Activity Guide',
  },
  'trade-it-up': {
    opening:
      'Your child starts with one tiny, nearly worthless object, like a paperclip, and trades their way up through real swaps with no money changing hands. They find who wants what they have, make real offers, hear a real no and keep a log of the climb. At the end, they lay out the chain and see how far a paperclip can go.',
    whatsIncluded: [
      'A 5-step guide from a paperclip to a laid-out trade chain',
      'A worked example where every trade leaves both people happier',
      'Trading circle card and Who wants it card',
      'Making the offer card and Fair trade check card',
      'The story of the whole chain, told to someone new',
    ],
    skillTags: ['Negotiation', 'Understanding Value', 'Communication', 'Courage', 'Fairness'],
    insideTheLearning: {
      lead:
        'Your child learns that a thing is not worth one fixed amount. It is worth more to the person who wants it, and every good trade gives both people something they want more than what they had.',
      skills: [
        { skill: 'Communication', where: 'Making an offer out loud and listening for what the other person wants' },
        { skill: 'Economics', where: 'Seeing value change from one person to the next' },
        { skill: 'Math', where: 'Estimating what each object is worth and tracking the climb' },
        { skill: 'Life Skills', where: 'Hearing no, trying again and checking every deal is fair' },
        { skill: 'Writing', where: 'Keeping a trade log that tells the story of the chain' },
      ],
    },
    format: 'Project Guide',
  },
  'gift-budget-challenge': {
    opening:
      'Your kid plans the gifts for a birthday, a holiday or any special occasion with one real amount of money. They split it across their list, find a clue about what each person would love, catch every hidden cost including tax worked out in their head, cut and swap until it fits, then buy, keep the receipts and compare them with the plan.',
    whatsIncluded: [
      'Five steps, from setting the number to comparing the receipts with the plan',
      'A gift detective card for finding what each person would really love, without asking',
      'A gift idea bank by price: free, under $5, under $10, homemade and done together',
      'Tax in your head, hidden costs, make-it-fit moves and homemade cost-per-gift math',
      'Works for birthdays, holidays and any special occasion, with three levels per step',
    ],
    skillTags: ['STEM', 'Budgeting', 'Division', 'Percentages', 'Thoughtful Giving'],
    insideTheLearning: {
      lead:
        'Your kid gets one real amount of money and a list of people they care about. Splitting it, pricing every cost and cutting until it fits is real math, and starting every gift from a clue about the person keeps it about giving.',
      skills: [
        { skill: 'Division', where: 'Splitting one budget across the whole list' },
        { skill: 'Decimals and Money', where: 'Prices, totals and the change at the register' },
        { skill: 'Percentages', where: 'Working out the tax in their head' },
        { skill: 'Trade-offs', where: 'Deciding what to cut, swap or make when the total runs over' },
        { skill: 'Thoughtful Giving', where: 'Finding a clue about what each person would really love' },
      ],
    },
    format: 'Project Guide',
  },
  'learn-a-local-craft': {
    opening:
      'Your kid learns a traditional craft from the hands of someone who still makes it: a weaver, a potter, a carver, or a grandparent who knits. They read a finished piece like a detective, take a real lesson, work out what the maker earns per hour, then make a piece on their own and write its story.',
    whatsIncluded: [
      'Five steps, from finding the craft to making a piece on your own',
      'Find the craft, Read a piece, Ask the maker, Count the cost and Story cards',
      'How to find a maker who teaches, at home or wherever you travel',
      'The math of a fair price: hours, materials and what the maker earns per hour',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Cultural Awareness', 'Hands-On Making', 'Fair Value', 'Observation', 'Respect'],
    insideTheLearning: {
      lead:
        'Your kid learns a craft from the person who keeps it alive. Reading a finished piece, making one with their own hands and working out the maker\'s hourly earnings turns a souvenir into a lesson in history, materials and fair value.',
      skills: [
        { skill: 'Social Studies', where: 'How a craft carries a place\'s history' },
        { skill: 'Hands-On Making', where: 'Copying a maker, then making a piece alone' },
        { skill: 'Math', where: 'Hours, materials and earnings per hour' },
        { skill: 'Observation', where: 'Reading how a finished piece was made' },
        { skill: 'Respect', where: 'Paying for a lesson and asking before copying a pattern' },
      ],
    },
    format: 'Project Guide',
  },
  'house-detective': {
    opening:
      'Your kid works out why houses look the way they do where you are. They sketch the houses around them, match every roof, wall and window to the weather, check their theory with someone who lives there, then build a small model house for this climate and test it against the sun, the rain and the wind. Real-world STEM: geography, heat, design and fair testing in one walk and one build.',
    whatsIncluded: [
      'Five steps, from a slow walk to testing your own model house',
      'House clues, Why it\'s built that way, Ask a local, Build it and Test it cards',
      'An ice cube test for heat, plus rain and wind tests, with a plain box to compare',
      'Works where you travel or on your own street at home',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['STEM', 'Geography', 'Engineering', 'Observation', 'Fair Testing'],
    insideTheLearning: {
      lead:
        'Your kid reads a house like a weather report. Spotting what repeats, matching it to the climate and testing a model of their own turns a walk through a new place into geography, science and design.',
      skills: [
        { skill: 'Geography', where: 'How climate shapes the way people build' },
        { skill: 'Science', where: 'Heat, shade, rain and wind on a building' },
        { skill: 'Engineering', where: 'Designing, building and testing a model house' },
        { skill: 'Observation', where: 'Sketching what repeats on every house' },
        { skill: 'Fair Testing', where: 'Two same-size houses, one change at a time' },
      ],
    },
    format: 'Project Guide',
  },
  'bread-lab': {
    opening:
      'Your kid finds out that bread is alive before it\'s food. They wake yeast in cold, warm and hot water, feed it until it blows up a balloon, knead dough until it stretches thin as a window, measure the rise, then bake a real loaf and use baker\'s math to scale it. Real-world STEM: biology, chemistry and percentages in one loaf.',
    whatsIncluded: [
      'Five steps, from waking the yeast to scaling the recipe',
      'Yeast test, Balloon test, Basic loaf, Knead it, Rise watch and Baker\'s math cards',
      'A real loaf recipe by weight, with the window test for kneading',
      'Baker\'s percentages, the math bakers use to make any size of loaf',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['STEM', 'Science', 'Measurement', 'Percentages', 'Baking'],
    insideTheLearning: {
      lead:
        'Your kid proves yeast is alive, catches its gas in a balloon and measures the dough rising, then bakes a real loaf. Baker\'s percentages turn one recipe into any size, which is real math they will use again.',
      skills: [
        { skill: 'Science', where: 'Yeast is alive: it eats sugar and makes gas' },
        { skill: 'Fair Testing', where: 'Cold, warm and hot water side by side' },
        { skill: 'Measurement', where: 'Weighing ingredients and tracking the rise' },
        { skill: 'Percentages', where: 'Scaling a recipe with baker\'s math' },
        { skill: 'Life Skills', where: 'Baking a real loaf from scratch' },
      ],
    },
    format: 'Project Guide',
  },
  'radio-drama-studio': {
    opening:
      'Your kid turns a story into an audio drama people can listen to. They pick a scene from a book they love or a story they wrote, mark the script for pauses and feeling, slow down until every word is clear, make sound effects with things around the house, then record, edit and share it with family and friends.',
    whatsIncluded: [
      'Five steps, from picking a scene to sharing the finished recording',
      'Cast it, Script marks, Warm up, Listen back, Sound kitchen and Quiet studio cards',
      'A words-per-minute check that turns \'slow down\' into a number',
      'Sound effects from things around the house, and a closet-of-clothes studio',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Reading Aloud', 'Fluency', 'Clear Speaking', 'Sound Design', 'Storytelling'],
    insideTheLearning: {
      lead:
        'Your kid reads for an audience that can\'t see the page. Marking a script, listening back to their own takes and counting words per minute builds fluent, expressive reading, and the sound effects and editing make it a finished show people want to hear.',
      skills: [
        { skill: 'Reading', where: 'Pace, pauses and expression when reading aloud' },
        { skill: 'Speaking', where: 'Saying every word clearly' },
        { skill: 'Math', where: 'Counting words per minute to check the pace' },
        { skill: 'Sound Design', where: 'Telling a story with sound effects and music' },
        { skill: 'Self-Review', where: 'Listening back and fixing one thing at a time' },
      ],
    },
    format: 'Project Guide',
  },
  'build-the-book': {
    opening:
      'Your kid builds the setting of a book they love, in a shoebox, with LEGO or out in the yard, using only what the words say. They hunt the clues, sort what the book said from what they guessed, flag every guess, check the build line by line, then compare it with someone else\'s.',
    whatsIncluded: [
      'Five steps, from hunting clues to touring the finished build',
      'Good passages, Clue hunt, Said or guessed, Build rules, Line check and Where we differ cards',
      'Two colours of flags: what the book said, and what your kid guessed',
      'A line-by-line check that catches what the first reading skipped',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Close Reading', 'Inference', 'Evidence', 'Building', 'Reading Comprehension'],
    insideTheLearning: {
      lead:
        'Your kid builds a book\'s setting from the words alone, then proves every piece with a line from the text. Flags in two colours make the difference between what the author wrote and what the reader assumed something they can see and count.',
      skills: [
        { skill: 'Close Reading', where: 'Hunting every clue about a place' },
        { skill: 'Inference', where: 'A guess with a clue behind it' },
        { skill: 'Evidence', where: 'Pointing to the line that proves each piece' },
        { skill: 'Building', where: 'Turning words into a model' },
        { skill: 'Comparing', where: 'Settling differences by rereading' },
      ],
    },
    format: 'Project Guide',
  },
  'time-capsule': {
    opening:
      'Your kid packs a record of right now for the person they\'ll be in a few years. They survey real prices, cut a paper strip to their exact height, trace their hand and foot, ask everyone at home the same questions, write predictions and a letter to future them, then seal it with an opening date and a small ceremony.',
    whatsIncluded: [
      'Five steps, from a price survey to the sealing ceremony',
      'Price survey, Measure me, Family snapshot, Predictions, Letter to future me and Pack and open cards',
      'A height strip, traced hand and foot, and four questions for everyone at home',
      'The percent-change formula for comparing prices on opening day',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Writing', 'Measurement', 'Interviewing', 'Predictions', 'Percent Change'],
    insideTheLearning: {
      lead:
        'Your kid packs a record of right now for the person they\'ll grow into: real prices, real measurements, the family\'s own words and predictions with reasons. Opening day turns it into a comparison they can measure, not just a memory.',
      skills: [
        { skill: 'Writing', where: 'A letter to a real future reader' },
        { skill: 'Math', where: 'Prices, measurements and percent change' },
        { skill: 'Interviewing', where: 'The same questions for everyone' },
        { skill: 'Predicting', where: 'A guess with a reason and a certainty score' },
        { skill: 'Self-Awareness', where: 'Who they are now, and who they\'re becoming' },
      ],
    },
    format: 'Project Guide',
  },
  'training-plan': {
    opening:
      'Your kid trains for 30 days toward one thing their body can\'t do yet: run 2 km without stopping, hold a plank for a minute, swim a length or land a cartwheel. They test where they start, build a calendar with rest days in it, log every session, adjust the plan on day 15, then test again on day 30 the exact same way.',
    whatsIncluded: [
      'Five steps, from picking a goal to the day-30 retest',
      'Goal check, Start test, Build-up rules, Sample plans, Log and adjust and Sore or hurt cards',
      'Sample plans for running, push-ups, a plank, a cartwheel and swimming',
      'A day-15 check that changes the plan from the log',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Planning', 'Endurance', 'Data', 'Self-Discipline', 'Healthy Habits'],
    insideTheLearning: {
      lead:
        'Your kid picks something their body can\'t do yet and plans 30 days to get there, with rest days, a log and a fair retest. Goals are about what the body does, never how it looks, and the graph shows exactly what the plan achieved.',
      skills: [
        { skill: 'Planning', where: 'A 30-day calendar with rest built in' },
        { skill: 'Physical Health', where: 'Steady training toward one goal' },
        { skill: 'Data', where: 'A start test, a log and a retest graphed' },
        { skill: 'Self-Discipline', where: 'Showing up on the planned days' },
        { skill: 'Problem-Solving', where: 'Adjusting the plan on day 15' },
      ],
    },
    format: 'Project Guide',
  },
  'risky-play-lab': {
    opening:
      'Your kid learns to judge a physical risk instead of avoiding it or ignoring it. They hunt for hidden hazards, score the risk of a climb, a balance, a jump, a fast slope or a real hammer, set their own safe-enough line inside the limits you choose, try it, and step it up one notch at a time to a top rung they pick themselves.',
    whatsIncluded: [
      'Five steps, from picking a challenge to stepping it up',
      'Risky play types, Outer limits, Hazard hunt, Risk score, Say this instead and Step it up cards',
      'Risk versus hazard, and a simple chance times ouch score',
      'A card of words to use instead of \'be careful\'',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Risk Judgment', 'Physical Confidence', 'Hazard Spotting', 'Decision-Making', 'Outdoor Play'],
    insideTheLearning: {
      lead:
        'Your kid learns to judge a physical risk instead of avoiding or ignoring it. Inside limits you set, they check for hidden hazards, score the risk, set their own line and step it up gradually, which builds real confidence and real judgment.',
      skills: [
        { skill: 'Risk Judgment', where: 'Chance times ouch, scored before each try' },
        { skill: 'Hazard Spotting', where: 'Finding what can\'t be seen from the ground' },
        { skill: 'Physical Skills', where: 'Climbing, balancing, jumping and tools' },
        { skill: 'Decision-Making', where: 'Choosing a safe-enough line and a stop word' },
        { skill: 'Confidence', where: 'Small steps up, each one judged' },
      ],
    },
    format: 'Project Guide',
  },
  'mend-it-make-it': {
    opening:
      'Your kid learns to keep clothes going instead of giving up on them. They thread a needle and test two stitches, sew a loose button back on so it lasts, measure and sew a patch over a hole, then turn a worn-out shirt or pair of jeans into something new they\'ll use every day: a cushion cover, a bag or a scrunchie.',
    whatsIncluded: [
      'Five steps, from two test stitches to a finished remake',
      'Stitch basics, Button, Patch it, Remake ideas, Measure and cut and Test it cards',
      'A cushion cover, bag or scrunchie from old clothes, with seam allowance math',
      'Needle safety for young kids, with big blunt needles',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Sewing', 'Measurement', 'Life Skills', 'Sustainability', 'Making'],
    insideTheLearning: {
      lead:
        'Your kid learns to keep clothes going: a button that stays on, a patch that holds, and a worn-out shirt turned into something they use every day. Measuring, seam allowances and a real test make it a maker project, not a chore.',
      skills: [
        { skill: 'Life Skills', where: 'Sewing on buttons and patching holes' },
        { skill: 'Measurement', where: 'Patch sizes and seam allowances' },
        { skill: 'Making', where: 'Turning old clothes into something new' },
        { skill: 'Fine Motor', where: 'Threading, knotting and even stitches' },
        { skill: 'Sustainability', where: 'Repairing instead of replacing' },
      ],
    },
    format: 'Project Guide',
  },
  'navigate-by-the-stars': {
    opening:
      'Your kid finds north with nothing but the night sky. They turn their hand into a sky ruler, follow the Big Dipper to the North Star (or the Southern Cross to south), measure how high it sits to work out how far north you live, build the moon\'s phases with a lamp and an orange, then lead the family on a short night walk by the stars.',
    whatsIncluded: [
      'Five steps, from a hand sky ruler to leading a night walk',
      'Hand ruler, Find north, Southern sky, Latitude, Moon model and Night walk cards',
      'How to find the North Star, with a Cassiopeia backup and a Southern Cross version',
      'A lamp-and-orange moon model you can do indoors on a cloudy night',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['STEM', 'Astronomy', 'Navigation', 'Measurement', 'Geography'],
    insideTheLearning: {
      lead:
        'Your kid finds north with nothing but the night sky, then measures how far north they live with their own fist and checks it on a map. Real-world STEM: astronomy, angles and navigation, ending with a night walk they lead themselves.',
      skills: [
        { skill: 'Astronomy', where: 'Finding the North Star and the moon\'s phases' },
        { skill: 'Measurement', where: 'Angles measured with a fist' },
        { skill: 'Geography', where: 'Latitude worked out from the sky' },
        { skill: 'Navigation', where: 'Leading a walk by the stars' },
        { skill: 'Science', where: 'A model of why the moon changes shape' },
      ],
    },
    format: 'Project Guide',
  },
  'learn-a-local-dance': {
    opening:
      'Your kid learns a traditional dance from someone who keeps it, where you\'re travelling or from your family\'s own roots. They ask what the dance is for, find the count hiding in its music, break the moves into a map they can practise in small chunks, then tell its story and perform it for family.',
    whatsIncluded: [
      'Five steps, from finding the dance to a family show night',
      'Find the dance, Ask the dancer, Count the music, Move map and Show night cards',
      'Works while travelling or at home through family roots and community dance nights',
      'How to tell dances everyone may join from dances kept for ceremonies',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Cultural Awareness', 'Movement', 'Music', 'Respect', 'Performance'],
    insideTheLearning: {
      lead:
        'Your kid learns a dance from the people who keep it, asks what it means, finds the count in its music and maps the moves. The show night ends with its story told in their own words.',
      skills: [
        { skill: 'Social Studies', where: 'What a dance celebrates and where it comes from' },
        { skill: 'Music', where: 'Finding the count and the strong beat' },
        { skill: 'Movement', where: 'Learning a dance in small chunks' },
        { skill: 'Respect', where: 'Asking first, and knowing which dances to only watch' },
        { skill: 'Performance', where: 'Telling the story, then dancing it' },
      ],
    },
    format: 'Project Guide',
  },
  'feedback-studio': {
    opening:
      'Your kid learns to give feedback someone can actually use, and to hear it without arguing back. They sort useful feedback from empty praise, try a simple method on low-stakes things like a muffin or a chess game, practise taking it without a single \'but\', run a family studio session, then use one piece of feedback to make a second version and show the two side by side.',
    whatsIncluded: [
      'Five steps, from sorting useful feedback to making version 2',
      'Feedback test, Point ask try, Take it in, Studio session and Use it or not cards',
      'A But jar that counts every \'but\' and \'I meant to\', grown-ups included',
      'A family studio session where every maker asks one focus question',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Giving Feedback', 'Receiving Feedback', 'Communication', 'Growth Mindset', 'Revision'],
    insideTheLearning: {
      lead:
        'Your kid learns to give feedback someone can actually use, and to take it without arguing back. A family studio session and a version 2 shown beside version 1 make the change something everyone can see.',
      skills: [
        { skill: 'Communication', where: 'Specific, kind, useful feedback' },
        { skill: 'Emotional Skills', where: 'Taking feedback without defending' },
        { skill: 'Revision', where: 'Making version 2 from real feedback' },
        { skill: 'Listening', where: 'Hearing the whole comment before answering' },
        { skill: 'Judgment', where: 'Choosing which feedback to use' },
      ],
    },
    format: 'Project Guide',
  },
  'fundraiser-challenge': {
    opening:
      'Your kid raises real money for a cause they care about. They find out who it helps and what a set amount buys, turn that into a goal they can picture, pick a way to raise it, ask people they know for support, count every dollar in the open, then give it and tell every donor exactly what their money did.',
    whatsIncluded: [
      'Five steps, from choosing a cause to reporting back',
      'Cause check, Goal math, Ways to raise, Sponsor math, The ask and Report back cards',
      'Bake sale, car wash or a sponsored challenge, with the math for each',
      'Safe asking: only people you know, with a parent beside them',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Giving Back', 'Percentages', 'Public Speaking', 'Accountability', 'Planning'],
    insideTheLearning: {
      lead:
        'Your kid raises real money for a cause they care about, with a goal they can picture, an ask in their own words and every dollar counted in the open. The report back to donors, with a photo of what the money bought, is the proudest part.',
      skills: [
        { skill: 'Citizenship', where: 'Helping a cause they chose' },
        { skill: 'Math', where: 'Goal math, sponsor pledges and percent of goal' },
        { skill: 'Communication', where: 'Asking for support in their own words' },
        { skill: 'Accountability', where: 'Counting openly and reporting back' },
        { skill: 'Planning', where: 'Choosing and running the fundraiser' },
      ],
    },
    format: 'Project Guide',
  },
  'how-does-it-make-money': {
    opening:
      'Your kid finds out how something free or cheap really pays for itself. They pick a free game, a video site, a museum or a day out, collect real evidence like counted ads, receipts and what\'s sold at the exit, estimate the money with simple math, draw a one-page money map, then plan how an idea of their own would make money.',
    whatsIncluded: [
      'Five steps, from a first guess to your own money plan',
      'Money finder, Ad count, Day-out clues, Money math, Money map and Your money plan cards',
      'Real evidence: counted ads, receipts and what\'s sold at the exit',
      'A one-page money map with thicker arrows for bigger money',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Business Models', 'Media Literacy', 'Estimation', 'Data', 'Critical Thinking'],
    insideTheLearning: {
      lead:
        'Your kid finds out who really pays for the free things they use, from counted ads and real receipts. A money map and a plan for their own idea turn \'it\'s free\' into an understanding of business models and advertising.',
      skills: [
        { skill: 'Business', where: 'How free things make money' },
        { skill: 'Media Literacy', where: 'Ads, data and who pays for your attention' },
        { skill: 'Math', where: 'Estimating money from real counts' },
        { skill: 'Critical Thinking', where: 'Testing a guess against evidence' },
        { skill: 'Planning', where: 'A fair money plan for their own idea' },
      ],
    },
    format: 'Project Guide',
  },
  'play-the-world': {
    opening:
      'Your kid finds a game that kids where you are staying really play, learns it from them, and writes down the rules the same day so it is not forgotten. Then they teach it to the family and compare it with a game from home.',
    whatsIncluded: [
      'Five steps, from finding a game to comparing it with one from home',
      'Where to find games, Ask to play, Game card and Teach it cards',
      'The words to ask to join, learn the rules and find out the name',
      'A game card for each game, with what it shows about the place',
      'Three levels per step, for any game, anywhere',
    ],
    skillTags: ['Cultural Awareness', 'Communication', 'Writing', 'Courage', 'Physical Play'],
    insideTheLearning: {
      lead:
        'Your kid learns a game from the kids who play it, then writes the rules down the same day so it is not forgotten. Teaching it to the family is the test, and comparing it with a game from home shows what kids everywhere share.',
      skills: [
        { skill: 'Social Studies', where: 'What kids here play, and why' },
        { skill: 'Communication', where: 'Asking to join and learning a game across a language gap' },
        { skill: 'Writing', where: 'Rules clear enough for someone else to follow' },
        { skill: 'Courage', where: 'Asking to play with kids they have just met' },
        { skill: 'Physical Play', where: 'New ways to move, aim, run and play' },
      ],
    },
    format: 'Project Guide',
  },
  'people-scientist': {
    opening:
      'Your kid runs the scientific method on everyday people, with small, kind experiments. They notice a pattern, predict what will happen, test it with something friendly like saying hi first, count the results honestly and figure out why people reacted the way they did.',
    whatsIncluded: [
      'Five steps, from noticing a pattern to explaining the results',
      'Questions to test, Make a prediction, Kind tests, Reactions to count and Explain it cards',
      'A worked example: saying hi first on a path where people looked down',
      'A safe, kind way to test with strangers, always in public and with you there',
      'Three levels per step, from ages 6 to 14',
    ],
    skillTags: ['Scientific Method', 'Observation', 'Social Confidence', 'Data Collection', 'Open-Mindedness'],
    insideTheLearning: {
      lead:
        'A good people scientist turns people here are weird into a question they can test. Your kid predicts, runs a small kind experiment like saying hi first, counts what really happens and only then decides what it means. The surprises, like a puzzled look before a hi, are usually the best part.',
      skills: [
        { skill: 'Scientific Method', where: 'Predict, test, count and explain, in that order' },
        { skill: 'Observation', where: 'Noticing patterns in how people behave in different places' },
        { skill: 'Social Confidence', where: 'Going first with a hi, a smile or a held door' },
        { skill: 'Data Collection', where: 'Honest tally marks, fractions and comparing two places' },
        { skill: 'Open-Mindedness', where: 'Looking for the kindest explanation that fits the numbers' },
      ],
    },
    format: 'Project Guide',
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────

/** Look up a product description, with fallback for products not in the map */
export function getProductDescription(
  slug: string,
  fallbackDescription: string,
  category: string,
  activityCount: number | null,
  isBundle: boolean,
): ProductDescription {
  if (productDescriptions[slug]) return productDescriptions[slug];

  // Auto-generate for unknown products
  const whatsIncluded = [
    activityCount ? `${activityCount} guided activities` : 'Guided activities with step-by-step instructions',
    'Age adaptation notes included',
    'Minimal or no materials needed',
    'PDF guide: open on any device',
  ];

  return {
    opening: fallbackDescription,
    whatsIncluded,
    skillTags: [],
    format: isBundle ? 'Bundle' : 'Project Guide',
  };
}

/** Get "Best For" list for a category */
export function getBestFor(category: string): string[] {
  return SHARED_BEST_FOR[category] || SHARED_BEST_FOR.default;
}
