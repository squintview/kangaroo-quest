import { scatter, rawSvg, COLORS, COLOR_NAMES, SHAPE_CORNERS } from '../svg.js';

function rectGrid(rows, cols, shaded = new Set(), cell = 46) {
  const pad = 6;
  let body = `<rect x="${pad}" y="${pad}" width="${cols * cell}" height="${rows * cell}" fill="#fff"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (shaded.has(r * cols + c)) body += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="${COLORS.purple}"/>`;
  }
  for (let r = 0; r <= rows; r++) body += `<line x1="${pad}" y1="${pad + r * cell}" x2="${pad + cols * cell}" y2="${pad + r * cell}" stroke="#2b2a4a" stroke-width="2.5"/>`;
  for (let c = 0; c <= cols; c++) body += `<line x1="${pad + c * cell}" y1="${pad}" x2="${pad + c * cell}" y2="${pad + rows * cell}" stroke="#2b2a4a" stroke-width="2.5"/>`;
  return rawSvg(cols * cell + pad * 2, rows * cell + pad * 2, body, `A ${rows} by ${cols} grid`);
}

function countSquares(m, n) {
  let t = 0;
  for (let k = 1; k <= Math.min(m, n); k++) t += (m - k + 1) * (n - k + 1);
  return t;
}

const FRACTIONS = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [1, 6]];
const fstr = ([a, b]) => `${a}/${b}`;
const fspeak = ([a, b]) => `${a === 1 ? 'one' : a === 2 ? 'two' : 'three'} ${{ 2: a > 1 ? 'halves' : 'half', 3: a > 1 ? 'thirds' : 'third', 4: a > 1 ? 'quarters' : 'quarter', 5: a > 1 ? 'fifths' : 'fifth', 6: 'sixth' }[b]}`;

export default [
  {
    id: 'sh.count', topic: 'shapes', strategy: 'count', levels: { 1: [3], 2: [3, 4] },
    make(rng, grade, pts) {
      const kinds = ['circle', 'square', 'triangle', 'star'];
      const total = grade === 1 ? 12 : 16;
      const items = Array.from({ length: total }, () => ({ kind: rng.pick(kinds), color: rng.pick(COLOR_NAMES.slice(0, 4)) }));
      const figure = scatter(items, rng, { cols: grade === 1 ? 6 : 8 });
      if (pts === 4) {
        const color = rng.pick(['red', 'blue', 'green', 'yellow']);
        const notKind = rng.pick(kinds);
        const ans = items.filter((it) => it.color === color && it.kind !== notKind).length;
        return {
          prompt: `How many ${color} shapes are NOT ${notKind}s?`, figure, answer: ans,
          numeric: { min: 0, max: 20, spread: 2, extra: [items.filter((it) => it.color === color).length, items.filter((it) => it.kind !== notKind).length] },
          hints: [`First find all the ${color} shapes.`, `Now cross out the ${color} ${notKind}s. Count what is left.`],
          why: `There are ${items.filter((it) => it.color === color).length} ${color} shapes. ${items.filter((it) => it.color === color && it.kind === notKind).length} of them are ${notKind}s, so ${ans} are not.`,
        };
      }
      const kind = rng.pick(kinds);
      const ans = items.filter((it) => it.kind === kind).length;
      return {
        prompt: `How many ${kind}s are in the picture?`, figure, answer: ans,
        numeric: { min: 0, max: 20, spread: 2, extra: [ans + 1, ans - 1] },
        hints: [`Touch each ${kind} as you count it.`, 'Go row by row, from left to right, so you do not miss any.'],
        why: `Counting row by row, there are ${ans} ${kind}s.`,
      };
    },
  },
  {
    id: 'sh.corners', topic: 'shapes', strategy: 'groups', levels: { 1: [4], 2: [4] },
    make(rng, grade) {
      const kinds = grade === 1 ? ['triangle', 'square'] : ['triangle', 'square', 'pentagon', 'hexagon'];
      const counts = Object.fromEntries(kinds.map((k) => [k, rng.int(1, grade === 1 ? 4 : 3)]));
      const items = rng.shuffle(kinds.flatMap((k) => Array(counts[k]).fill(0).map(() => ({ kind: k, color: rng.pick(['red', 'blue', 'green', 'yellow', 'orange']) }))));
      const ans = kinds.reduce((s, k) => s + counts[k] * SHAPE_CORNERS[k], 0);
      const nShapes = items.length;
      return {
        prompt: 'How many corners do all these shapes have altogether?',
        figure: scatter(items, rng, { cols: Math.min(6, nShapes) }),
        answer: ans,
        numeric: { min: 1, max: 80, spread: 3, extra: [nShapes, ans - 1, ans + 1, ans - 3, ans + 4] },
        hints: ['A triangle has 3 corners, a square has 4' + (grade === 2 ? ', a pentagon 5, a hexagon 6.' : '.'), 'Count the corners for each kind of shape, then add.'],
        why: kinds.map((k) => `${counts[k]} ${k}${counts[k] > 1 ? 's' : ''} × ${SHAPE_CORNERS[k]} = ${counts[k] * SHAPE_CORNERS[k]}`).join('; ') + `. Total: ${ans}.`,
      };
    },
  },
  {
    id: 'sh.squares', topic: 'shapes', strategy: 'count', levels: { 1: [5], 2: [4, 5] },
    make(rng, grade, pts) {
      const [m, n] = grade === 1 || pts === 4 ? rng.pick([[2, 2], [2, 3]]) : rng.pick([[3, 3], [2, 4], [3, 4]]);
      const ans = countSquares(m, n);
      const parts = [];
      for (let k = 1; k <= Math.min(m, n); k++) parts.push(`${(m - k + 1) * (n - k + 1)} of size ${k}×${k}`);
      return {
        prompt: 'How many squares of any size can you find in this picture?',
        figure: rectGrid(m, n),
        answer: ans,
        numeric: { min: 1, max: 40, spread: 2, extra: [m * n, m * n + 1, ans + 1, ans - 1] },
        hints: ['First count the small squares.', 'Now look for bigger squares made of 2 × 2 small squares' + (Math.min(m, n) > 2 ? ', and 3 × 3!' : '.')],
        why: `There are ${parts.join(', ')}. Altogether ${ans} squares.`,
      };
    },
  },
  {
    id: 'sh.fraction', topic: 'shapes', strategy: 'count', levels: { 1: [4], 2: [3, 4] },
    make(rng, grade, pts) {
      if (pts === 3) {
        const f = rng.pick(FRACTIONS.slice(0, 5));
        const sizes = [[2, 2], [2, 3], [2, 4], [3, 3], [3, 4]].filter(([r, c]) => (r * c) % f[1] === 0);
        const [r, c] = rng.pick(sizes);
        const k = (r * c * f[0]) / f[1];
        const shaded = new Set(rng.sample([...Array(r * c).keys()], k));
        return {
          prompt: 'All the small squares are the same size. What part of the shape is shaded?',
          figure: rectGrid(r, c, shaded),
          answer: f,
          distractors: FRACTIONS.filter((g) => g[0] * f[1] !== f[0] * g[1]),
          key: fstr, fmt: fstr, speakChoice: fspeak,
          hints: [`Count all the small squares: there are ${r * c}.`, `${k} of them are shaded. Can you split the shape into equal groups so one group matches the shaded part?`],
          why: `${k} out of ${r * c} squares are shaded. That is the same as ${fstr(f)}.`,
        };
      }
      const quarter = grade === 2 && rng.chance(0.4);
      const T = quarter ? rng.pick([8, 12]) : rng.pick([4, 6, 8, 10, 12]);
      const target = quarter ? T / 4 : T / 2;
      const s = rng.int(1, target - 1);
      const [r, c] = { 4: [2, 2], 6: [2, 3], 8: [2, 4], 10: [2, 5], 12: [3, 4] }[T];
      const ans = target - s;
      const shaded = new Set(rng.sample([...Array(T).keys()], s));
      return {
        prompt: `How many more small squares must be shaded so that exactly ${quarter ? 'one quarter' : 'half'} of the shape is shaded?`,
        figure: rectGrid(r, c, shaded),
        answer: ans,
        numeric: { min: 0, max: 12, spread: 2, extra: [target, T - s, s, ans + 1] },
        hints: [`There are ${T} small squares. ${quarter ? 'One quarter' : 'Half'} of ${T} is…?`, `${s} are already shaded. How many more to reach ${target}?`],
        why: `${quarter ? 'One quarter' : 'Half'} of ${T} is ${target}. ${s} are shaded, so ${target} − ${s} = ${ans} more.`,
      };
    },
  },
];
