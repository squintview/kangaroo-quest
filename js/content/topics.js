export const TOPICS = [
  { id: 'numbers', name: 'Number Mountain', icon: '🏔️', color: '#e8f0ff', blurb: 'Tens and ones, number lines, digit cards.' },
  { id: 'arithmetic', name: 'Balance Bay', icon: '⚖️', color: '#fff0de', blurb: 'Adding, taking away, missing numbers, balances.' },
  { id: 'patterns', name: 'Pattern Forest', icon: '🌳', color: '#e6f7ea', blurb: 'What comes next? Find the rule.' },
  { id: 'shapes', name: 'Shape City', icon: '🔺', color: '#f2e9ff', blurb: 'Count shapes, corners, squares and triangles.' },
  { id: 'spatial', name: 'Cube Canyon', icon: '🧊', color: '#e5f6ff', blurb: 'Cubes, turns, mirrors and maps.' },
  { id: 'logic', name: 'Puzzle Palace', icon: '🏰', color: '#ffeef2', blurb: 'Clues, order and careful thinking.' },
  { id: 'counting', name: 'Counting Cove', icon: '🐚', color: '#e4f6f2', blurb: 'How many ways? Make a list.' },
  { id: 'measure', name: 'Clock Tower', icon: '⏰', color: '#efecff', blurb: 'Clocks, calendars, coins and rulers.' },
  { id: 'stories', name: 'Story Land', icon: '📖', color: '#fcecff', blurb: 'Word problems in one or more steps.' },
];

export const topicById = (id) => TOPICS.find((t) => t.id === id);

export const STRATEGIES = {
  draw: { name: 'Draw it', icon: '✏️', tip: 'Make a quick picture, dots or tally marks to show the story.' },
  list: { name: 'Make a list', icon: '📝', tip: 'Write every possibility in order so you do not miss or repeat one.' },
  pattern: { name: 'Find the pattern', icon: '🔁', tip: 'Look at what changes from one step to the next. Does it repeat?' },
  backward: { name: 'Work backward', icon: '⏪', tip: 'Start from the end and undo each step.' },
  eliminate: { name: 'Cross out', icon: '❌', tip: 'Use each clue to cross out answers that cannot be true.' },
  count: { name: 'Count carefully', icon: '👆', tip: 'Touch or mark each thing as you count it, so you count it only once.' },
  groups: { name: 'Equal groups', icon: '🧺', tip: 'Count by 2s, 5s or 10s when things come in equal groups.' },
  imagine: { name: 'Picture it in your head', icon: '🧠', tip: 'Imagine turning, flipping or folding. Use your hand to act it out.' },
  check: { name: 'Guess and check', icon: '🔍', tip: 'Try an answer, test it with every clue, then adjust.' },
  think: { name: 'Think it through', icon: '💭', tip: 'Read slowly. What do you know? What do you need?' },
};

export const COACH_TIPS = {
  numbers: 'Look at the tens first, then the ones. A long bar is worth 10.',
  arithmetic: 'On a balance, both sides weigh the same. Swap what you know into what you need.',
  patterns: 'Find the part that repeats, or how much it grows each time.',
  shapes: 'Count small shapes first, then shapes made of 2, 3 or 4 pieces.',
  spatial: 'Use your hand! Turn it like the clock hands, or hold it up to a mirror.',
  logic: 'Read one clue at a time and cross out what cannot be true.',
  counting: 'Make a list in order: start with the first choice and pair it with every other one.',
  measure: 'On a ruler, start counting from where the object starts, not always from 0.',
  stories: 'Draw the story. Who has how many? What happens first, then next?',
};
