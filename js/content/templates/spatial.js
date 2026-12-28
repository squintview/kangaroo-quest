import { cubeTowers, polyomino, gridCells, pathGrid, diceRow } from '../svg.js';

// ---- polyomino transforms (used for turning) ----
const rot = (cells) => cells.map(([r, c]) => [c, -r]); // quarter turn clockwise (screen coordinates)
const flip = (cells) => cells.map(([r, c]) => [r, -c]);
const norm = (cells) => {
  const mr = Math.min(...cells.map((p) => p[0])), mc = Math.min(...cells.map((p) => p[1]));
  return cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
export const polyKey = (cells) => JSON.stringify(norm(cells));
export const rotateN = (cells, n) => { let x = cells; for (let i = 0; i < ((n % 4) + 4) % 4; i++) x = rot(x); return norm(x); };
export const flipped = (cells) => norm(flip(cells));
// Shapes with no symmetry at all, so all 8 turned/flipped versions look different.
export const ASYM_SHAPES = [
  [[0, 0], [1, 0], [2, 0], [2, 1]],            // L
  [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]],    // P
  [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]],    // F
  [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0]],    // N
  [[0, 1], [1, 0], [1, 1], [2, 1], [3, 1]],    // Y
];

// ---- grid pictures (used for mirrors) ----
const mirrorH = (g) => g.map((row) => row.slice().reverse());
const mirrorV = (g) => g.slice().reverse();
const rot180 = (g) => mirrorV(mirrorH(g));
const gkey = (g) => g.map((r) => r.map((x) => x || '.').join('')).join('/');
const toCells = (g) => g.flatMap((row, r) => row.map((color, c) => (color ? { r, c, color } : null)).filter(Boolean));

const DIRS = { '→': [0, 1], '←': [0, -1], '↑': [-1, 0], '↓': [1, 0] };
const DIR_WORD = { '→': 'right', '←': 'left', '↑': 'up', '↓': 'down' };
const ITEMS = [['🍎', 'the apple'], ['🍌', 'the banana'], ['🥕', 'the carrot'], ['🍓', 'the strawberry'], ['🌻', 'the flower'], ['⭐', 'the star'], ['🍄', 'the mushroom']];

export default [
  {
    id: 'sp.cubes', topic: 'spatial', strategy: 'count', levels: { 1: [3, 4], 2: [3, 4] },
    make(rng, grade, pts) {
      const n = grade === 1 ? (pts === 3 ? 3 : 4) : 4 + (pts === 4 ? 1 : 0);
      const hs = Array.from({ length: n }, () => rng.int(1, grade === 1 ? 3 : 4));
      const total = hs.reduce((s, h) => s + h, 0);
      if (pts === 4) {
        const max = Math.max(...hs);
        if (hs.every((h) => h === max)) hs[0] = max - 1 || 1, hs[1] = max + 1;
        const tallest = Math.max(...hs);
        const ans = hs.reduce((s, h) => s + (tallest - h), 0);
        return {
          prompt: 'How many more cubes are needed so that every tower is as tall as the tallest tower?',
          figure: cubeTowers(hs), answer: ans,
          numeric: { min: 0, max: 30, spread: 2, extra: [hs.reduce((s, h) => s + h, 0), tallest, ans + 1, ans - 1] },
          hints: [`The tallest tower has ${tallest} cubes.`, 'For each tower, how many cubes are missing to reach that height? Add them up.'],
          why: `Missing cubes: ${hs.map((h) => tallest - h).join(' + ')} = ${ans}.`,
        };
      }
      return {
        prompt: 'How many cubes are used to build these towers?',
        figure: cubeTowers(hs), answer: total,
        numeric: { min: 1, max: 30, spread: 2, extra: [n, total + 1, total - 1, Math.max(...hs) * n] },
        hints: ['Count the cubes in each tower from bottom to top.', 'Add the towers together.'],
        why: `The towers have ${hs.join(' + ')} = ${total} cubes.`,
      };
    },
  },
  {
    id: 'sp.turn', topic: 'spatial', strategy: 'imagine', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const base = rotateN(rng.pick(ASYM_SHAPES), rng.int(0, 3));
      let turns, words;
      if (pts === 3) { const cw = rng.chance(0.5); turns = cw ? 1 : 3; words = `a quarter turn ${cw ? 'clockwise' : 'counterclockwise'}`; }
      else if (pts === 4) { turns = 2; words = 'a half turn'; }
      else { const k = rng.int(2, 3); turns = (4 - k) % 4; words = `${k === 2 ? 'two' : 'three'} quarter turns counterclockwise`; }
      const ans = rotateN(base, turns);
      const others = [0, 1, 2, 3].filter((t) => t !== turns % 4).map((t) => rotateN(base, t))
        .concat([0, 1, 2, 3].map((t) => flipped(rotateN(base, t))));
      return {
        prompt: `This shape is turned ${words}. What does it look like now?`,
        speech: `Look at the purple shape. It is turned ${words}. ${pts === 3 ? (turns === 1 ? 'Clockwise means the same way as the clock hands.' : 'Counterclockwise means the opposite way to the clock hands.') : ''} What does it look like now?`,
        figure: polyomino(base, { cell: 28, color: 'purple', frame: 4 }),
        answer: ans,
        distractors: rng.shuffle(others),
        key: polyKey, svgChoice: (v) => polyomino(v, { cell: 16, color: 'purple', frame: 4 }), speakChoice: () => 'this shape',
        hints: ['Trace the shape with your finger, or turn a sheet of paper to act it out.', pts === 3 ? 'A quarter turn moves the top of the shape to the side.' : 'A half turn turns it upside down AND swaps left and right.'],
        why: `${turns === 2 ? 'A half turn is the same as two quarter turns: the shape ends up upside down and back to front.' : turns === 1 ? 'Turning clockwise, the top of the shape moves to the right side.' : 'Turning counterclockwise, the top of the shape moves to the left side.'}${pts === 5 ? ` (${words} is the same as ${turns === 1 ? 'one quarter turn clockwise' : 'a half turn'}.)` : ''} Follow one special square, like the end of the longest side. Remember: turning never makes a mirror image.`,
      };
    },
  },
  {
    id: 'sp.mirror', topic: 'spatial', strategy: 'imagine', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const n = grade === 1 ? 3 : pts === 4 ? 3 : 4;
      const colors = pts === 5 ? ['red', 'blue'] : ['red'];
      let g;
      for (let tries = 0; tries < 200; tries++) {
        g = Array.from({ length: n }, () => Array.from({ length: n }, () => (rng.chance(0.4) ? rng.pick(colors) : null)));
        const ks = new Set([gkey(g), gkey(mirrorH(g)), gkey(mirrorV(g)), gkey(rot180(g))]);
        if (ks.size === 4 && toCells(g).length >= 3) break;
      }
      const ans = mirrorH(g);
      const change = (src) => {
        const c = src.map((row) => row.slice());
        const r = rng.int(0, n - 1), k = rng.int(0, n - 1);
        c[r][k] = c[r][k] ? null : colors[0];
        return c;
      };
      const distractors = [g, mirrorV(g), rot180(g), change(ans), change(ans), change(g)];
      return {
        prompt: 'The picture is held up to a mirror (the dashed line). What does the mirror show?',
        figure: gridCells(n, toCells(g), { cell: 40, mirrorLine: true }),
        answer: ans,
        distractors,
        key: gkey, svgChoice: (v) => gridCells(n, toCells(v), { cell: 22 }), speakChoice: () => 'this picture',
        hints: ['In a mirror, left and right swap. Top stays top.', 'The column next to the mirror stays next to the mirror.'],
        why: 'Each row is reversed: the square nearest the mirror stays nearest the mirror, and the far-left square moves to the far right. Top and bottom do not change.',
      };
    },
  },
  {
    id: 'sp.path', topic: 'spatial', strategy: 'imagine', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const n = grade === 1 ? 4 : 5;
      const steps = grade === 1 ? 4 : pts === 4 ? 6 : 8;
      let start, moves, pos;
      for (let t = 0; t < 500; t++) {
        start = { r: rng.int(0, n - 1), c: rng.int(0, n - 1) };
        moves = []; pos = { ...start };
        let ok = true;
        for (let i = 0; i < steps; i++) {
          const opts = Object.keys(DIRS).filter((d) => { const [dr, dc] = DIRS[d]; const r = pos.r + dr, c = pos.c + dc; return r >= 0 && r < n && c >= 0 && c < n; });
          const d = rng.pick(opts); moves.push(d);
          pos = { r: pos.r + DIRS[d][0], c: pos.c + DIRS[d][1] };
        }
        if (!ok || (pos.r === start.r && pos.c === start.c)) continue;
        break;
      }
      // Traps: swapping left/right or up/down.
      const follow = (map) => { let p = { ...start }; for (const m of moves) { const [dr, dc] = DIRS[map[m] || m]; p = { r: Math.min(n - 1, Math.max(0, p.r + dr)), c: Math.min(n - 1, Math.max(0, p.c + dc)) }; } return p; };
      const traps = [follow({ '→': '←', '←': '→' }), follow({ '↑': '↓', '↓': '↑' }), follow({ '→': '↓', '↓': '→', '←': '↑', '↑': '←' })];
      const cells = [pos];
      const same = (a, b) => a.r === b.r && a.c === b.c;
      for (const t of traps) if (!cells.some((c) => same(c, t)) && !same(t, start)) cells.push(t);
      while (cells.length < 5) { const c = { r: rng.int(0, n - 1), c: rng.int(0, n - 1) }; if (!cells.some((x) => same(x, c)) && !same(c, start)) cells.push(c); }
      const items = rng.sample(ITEMS, 5);
      const placed = cells.map((c, i) => ({ ...c, emoji: items[i][0], label: items[i][1] }));
      const ans = placed[0];
      const label = (p) => `${p.emoji} ${p.label.replace('the ', '')}`;
      return {
        prompt: `The kangaroo hops one square at a time: ${moves.join(' ')}. Where does it finish?`,
        speech: `The kangaroo hops one square at a time: ${moves.map((m) => DIR_WORD[m]).join(', ')}. Where does it finish?`,
        figure: pathGrid(n, start, placed),
        answer: ans, distractors: placed.slice(1),
        key: (p) => p.emoji, fmt: label, speakChoice: (p) => p.label,
        hints: ['Put your finger on the kangaroo.', 'Move your finger one square for each arrow, in order.'],
        why: `Following ${moves.join(' ')} square by square, the kangaroo lands on ${ans.label}.`,
      };
    },
  },
  {
    id: 'sp.dicebottom', topic: 'spatial', strategy: 'imagine', levels: { 2: [5] },
    make(rng) {
      const vals = Array.from({ length: rng.int(2, 3) }, () => rng.int(1, 6));
      const top = vals.reduce((s, v) => s + v, 0);
      const ans = 7 * vals.length - top;
      return {
        prompt: `On a dice, the dots on opposite faces always add up to 7. These dice are lying on a table. How many dots are on the bottom faces altogether?`,
        figure: diceRow(vals), answer: ans,
        numeric: { min: 1, max: 40, spread: 2, extra: [top, 7 * vals.length, ans + 1, ans - 1] },
        hints: ['The bottom face is opposite the top face.', `For each die: bottom = 7 − top.`],
        why: `Bottoms: ${vals.map((v) => `7 − ${v} = ${7 - v}`).join(', ')}. Total ${ans}.`,
      };
    },
  },
];
