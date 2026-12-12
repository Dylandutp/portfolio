interface Contribution {
  title: string;
  description: string;
  skill: string;
  alt: string;
  /** Start of this feature in the personal demo, in seconds. */
  start: number;
}

export interface Project {
  slug: string;
  name: string;
  teamSize: number;
  summary: string;
  build: string;
  repository: string;
  privateRepo?: boolean;
  teamVideo?: string;
  personalVideo: string;
  tags: string[];
  contributions: Contribution[];
}

export const projects: Project[] = [
  {
    slug: 'seven-seats',
    name: 'Seven Seats',
    teamSize: 6,
    summary: 'Our team built a floating seafood restaurant. Players sail and fish by day, then cook and serve their catch at night.',
    build: 'https://ryqshaw.itch.io/seven-seats',
    repository: 'https://github.com/Happy-Duck/CS417_OpenProject',
    teamVideo: 'WYtcrEACtcE',
    personalVideo: 'fNrW61Gl6do',
    tags: ['Sailing', 'Cooking', 'Pirates', 'Exploration', 'Fishing', 'Cozy'],
    contributions: [
      {
        title: 'Two-handed steering',
        description: 'I projected both controllers onto the plane of the wheel so players can steer even when their hands drift forward or back. I paired the throttle with a speed gauge and a vignette for comfort.',
        skill: 'VR interaction design',
        alt: 'The ship’s wheel and throttle at the helm of the floating restaurant.',
        start: 92,
      },
      {
        title: 'Navigation & autopilot',
        description: 'I built a map that reveals ports as players approach. Selecting a port turns it blue, and confirming it turns it red. My autopilot plots the route so players can get back to cooking.',
        skill: 'Pathfinding & UI design',
        alt: 'The chart table showing two of three ports discovered and controls for selecting a destination.',
        start: 145,
      },
      {
        title: 'Seagull encounters',
        description: 'I programmed seagulls to swoop in and steal food. A spatial audio cue gives players a chance to hear which side a gull is coming from, even with their eyes on the stove.',
        skill: 'Gameplay AI & spatial audio',
        alt: 'A seagull approaching the restaurant in search of a meal.',
        start: 36,
      },
      {
        title: 'Fire on deck',
        description: 'I built fires that spread and damage the boilers if left unattended. I added directional arrows and outlines to help players locate the danger, then made the extinguisher spray reduce the flames.',
        skill: 'Simulation & visual feedback',
        alt: 'A fire extinguisher aimed at a deck fire with a “Hold to Spray” prompt.',
        start: 122,
      },
    ],
  },
  {
    slug: 'life-sim',
    name: 'Life Sim',
    teamSize: 5,
    summary: 'Our team connected five rooms in a VR home. Players earn money in the office, grow ingredients in the garden and cook meals to keep their energy up.',
    build: 'https://fanged-shadow.itch.io/life-sim',
    repository: 'https://github.com/fangedShadow/CS417-MP2',
    privateRepo: true,
    teamVideo: 'ZarZVtwFfeA',
    personalVideo: 'gxr_tWBqbrg',
    tags: ['Life Sim', 'Automation', 'Job Simulator', 'Resource Management', 'Cooking', 'Farming'],
    contributions: [
      {
        title: 'Paperwork by hand',
        description: 'I turned office work into a sequence of physical actions. Players write, stamp, file and staple documents for delivery. If they miss a step, a hint explains what to fix and they keep the paper.',
        skill: 'Interaction design & error recovery',
        alt: 'The office desk with documents and tools for preparing a delivery.',
        start: 143,
      },
      {
        title: 'A shop that opens in stages',
        description: 'I made the first successful delivery unlock the supply shop. At $50, conveyors become available. Players can start laying out a production line while they save up for the machines.',
        skill: 'Progression & economy design',
        alt: 'The office upgrade shop offering conveyors and document-processing equipment.',
        start: 209,
      },
      {
        title: 'From desk to assembly line',
        description: 'I built machines that write, stamp and file paperwork, then added a robot and generator. Once the robot produces five files, players can deliver the whole batch for $120.',
        skill: 'Automation & systems design',
        alt: 'The automated office setup for producing files in batches.',
        start: 270,
      },
      {
        title: 'Work, rest & energy',
        description: 'I linked work speed to stress and energy shared across the house. Taking a break or eating a meal changes how quickly players can finish the next stack of paperwork.',
        skill: 'Resource simulation',
        alt: 'The player’s energy and stress indicators in the office.',
        start: 33,
      },
    ],
  },
  {
    slug: 'schoolbreakout',
    name: 'SchoolBreakout',
    teamSize: 2,
    summary: 'We built a VR escape room across a school. Players piece together clues from the computer lab, classroom and baseball field to find their way out.',
    build: 'https://dylandutp.itch.io/schoolbreakout',
    repository: 'https://github.com/seojiwon04/MP1b',
    personalVideo: 'NogqL30EiNw',
    tags: ['Escape Room', 'Puzzle', 'Logic', 'Mystery', 'Exploration', 'VR'],
    contributions: [
      {
        title: 'What can I pick up?',
        description: 'I added a green outline to show which objects players can grab. In rooms full of furniture and props, that small cue helps players recognize a useful object before reaching for it.',
        skill: 'Visual feedback & affordances',
        alt: 'A green outline identifying an object the player can grab.',
        start: 20,
      },
      {
        title: 'An inventory for clues',
        description: 'I designed a double tap of the trigger to store an item while holding it. Players can open the inventory with X and retrieve what they need later, leaving both hands free to explore.',
        skill: 'Input mapping & VR interfaces',
        alt: 'The inventory interface for storing and retrieving puzzle items.',
        start: 56,
      },
      {
        title: 'Hidden in the computer lab',
        description: 'I built a puzzle that reveals hidden symbols on the blackboard through an augmented view. Players decode the symbols, enter four digits on a keypad and retrieve a keycard behind glass.',
        skill: 'Puzzle design & interaction logic',
        alt: 'Hidden symbols on the computer lab blackboard that reveal a lock combination.',
        start: 163,
      },
      {
        title: 'Three targets on the field',
        description: 'I made each ring light up when a baseball passes through it. The scoreboard tracks successful hits, so players can see which targets they still need to clear.',
        skill: 'Physics interactions & game state',
        alt: 'The baseball challenge with three target rings and a scoreboard.',
        start: 240,
      },
    ],
  },
];
