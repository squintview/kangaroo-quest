import { cards, emojiRow, rawSvg, text } from '../svg.js';

const SETS = [
  { a: ['🎩', 'hats'], b: ['🧣', 'scarves'], c: ['🧤', 'pairs of gloves'], verb: 'outfits' },
  { a: ['🍦', 'ice-cream flavors'], b: ['🥣', 'cups or cones'], c: ['🍒', 'toppings'], verb: 'different ice creams' },
  { a: ['👕', 'T-shirts'], b: ['👖', 'pairs of pants'], c: ['👟', 'pairs of shoes'], verb: 'outfits' },
];

function routesGrid(m, n) {
  const cell = 54, pad = 20;
  let body = '';
  for (let r = 0; r <= m; r++) body += `<line x1="${pad}" y1="${pad + r * cell}" x2="${pad + n * cell}" y2="${pad + r * cell}" stroke="#2b2a4a" stroke-width="3"/>`;
  for (let c = 0; c <= n; c++) body += `<line x1="${pad + c * cell}" y1="${pad}" x2="${pad + c * cell}" y2="${pad + m * cell}" stroke="#2b2a4a" stroke-width="3"/>`;
  body += text(pad, pad, '🦘', { size: 28, weight: 400 }) + text(pad + n * cell, pad + m * cell, '🏠', { size: 28, weight: 400 });
  return rawSvg(n * cell + pad * 2, m * cell + pad * 2, body, 'A grid of paths');
}
const choose = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return Math.round(r); };

export default [
  {
    id: 'co.outfits', topic: 'counting', strategy: 'list', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const s = rng.pick(SETS);
      if (pts === 5) {
        const x = rng.int(2, 3), y = 2, z = 2, ans = x * y * z;
        return {
          prompt: `There are ${x} ${s.a[1]}, ${y} ${s.b[1]} and ${z} ${s.c[1]}. You choose one of each. How many ${s.verb} can you make?`,
          figure: emojiRow([...Array(x).fill(s.a[0]), ...Array(y).fill(s.b[0]), ...Array(z).fill(s.c[0])], 38),
          answer: ans, numeric: { min: 2, max: 30, spread: 2, extra: [x + y + z, x * y, x * y + z, ans + 2] },
          hints: [`First count the ways to pick the first two things: ${x} × ${y}.`, `Each of those can go with any of the ${z} ${s.c[1]}.`],
          why: `${x} × ${y} = ${x * y} ways for the first two. Each works with ${z} choices: ${x * y} × ${z} = ${ans}.`,
        };
      }
      const x = pts === 3 ? 2 : rng.int(3, 4), y = pts === 3 ? rng.int(2, 3) : 3, ans = x * y;
      return {
        prompt: `There are ${x} ${s.a[1]} and ${y} ${s.b[1]}. You choose one of each. How many ${s.verb} can you make?`,
        figure: emojiRow([...Array(x).fill(s.a[0]), ...Array(y).fill(s.b[0])], 40),
        answer: ans, numeric: { min: 2, max: 30, spread: 2, extra: [x + y, ans + 1, ans - 1, ans + x] },
        hints: [`Pick the first ${s.a[1].replace(/s$/, '')}. How many ways can it be matched?`, `Each of the ${x} can be matched with ${y}. Count by ${y}s.`],
        why: `Each of the ${x} goes with each of the ${y}: ${Array(x).fill(y).join(' + ')} = ${ans}.`,
      };
    },
  },
  {
    id: 'co.handshake', topic: 'counting', strategy: 'list', levels: { 1: [5], 2: [5] },
    make(rng, grade) {
      const n = grade === 1 ? rng.int(3, 4) : rng.int(4, 6);
      const cardsVariant = grade === 2 && rng.chance(0.35);
      const ans = cardsVariant ? n * (n - 1) : (n * (n - 1)) / 2;
      return {
        prompt: cardsVariant
          ? `${n} friends each send a card to every other friend. How many cards are sent altogether?`
          : `${n} friends meet. Each friend shakes hands once with every other friend. How many handshakes are there?`,
        answer: ans,
        numeric: { min: 1, max: 40, spread: 2, extra: [cardsVariant ? ans / 2 : ans * 2, n, n * n, ans + 1, ans - 1] },
        hints: cardsVariant
          ? ['Each friend sends a card to everyone except themselves.', `Each of the ${n} friends sends ${n - 1} cards.`]
          : ['Name the friends A, B, C… List the pairs: AB, AC…', 'A handshake between A and B is the same as between B and A. Count it once.'],
        why: cardsVariant
          ? `Each of the ${n} friends sends ${n - 1} cards: ${n} × ${n - 1} = ${ans}. (Cards go one way, so A→B and B→A are two cards.)`
          : `The first friend shakes ${n - 1} hands, the next ${n - 2} new ones, and so on: ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ans}.`,
      };
    },
  },
  {
    id: 'co.numbers', topic: 'counting', strategy: 'list', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const k = grade === 2 && pts === 5 ? 4 : 3;
      const withZero = grade === 2 && rng.chance(0.5);
      let ds = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], withZero ? k - 1 : k);
      if (withZero) ds = rng.shuffle([0, ...ds]);
      const made = [];
      for (const a of ds) for (const b of ds) if (a !== b && a !== 0) made.push(a * 10 + b);
      const ans = made.length;
      return {
        prompt: `Use two different cards to make a two-digit number. How many different numbers can you make?`,
        speech: `The cards are ${ds.join(', ')}. Use two different cards to make a two-digit number. How many different numbers can you make?`,
        figure: cards(ds),
        answer: ans, numeric: { min: 1, max: 30, spread: 2, extra: [k, k * k, k * (k - 1), ans + 1, ans - 1] },
        hints: ['Choose the tens card first. Then list every ones card that can go with it.', withZero ? 'Careful: a number cannot start with 0.' : 'Write them all down in order.'],
        why: `The numbers are ${made.sort((a, b) => a - b).join(', ')}. That is ${ans}.`,
      };
    },
  },
  {
    id: 'co.routes', topic: 'counting', strategy: 'list', levels: { 1: [5], 2: [5] },
    make(rng, grade) {
      const [m, n] = rng.pick(grade === 1 ? [[1, 2], [1, 3], [2, 2]] : [[1, 3], [2, 2], [2, 3]]);
      const ans = choose(m + n, m);
      return {
        prompt: 'The kangaroo walks along the lines to its house. It only goes RIGHT or DOWN. How many different ways can it go?',
        figure: routesGrid(m, n),
        answer: ans, numeric: { min: 1, max: 20, spread: 2, extra: [m + n, m * n, ans + 1, ans - 1] },
        hints: ['Every way uses the same number of right-steps and down-steps.', 'Write each way as letters, like R R D. How many orders are possible?'],
        why: `Each way uses ${n} right-steps and ${m} down-step${m > 1 ? 's' : ''}. There are ${ans} different orders for them.`,
      };
    },
  },
];
