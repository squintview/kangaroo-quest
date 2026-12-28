import { shapeEquations, balance, groups, diceRow } from '../svg.js';

const SHAPE_SET = [
  { kind: 'triangle', color: 'red', name: 'triangle' },
  { kind: 'circle', color: 'blue', name: 'circle' },
  { kind: 'square', color: 'green', name: 'square' },
  { kind: 'star', color: 'yellow', name: 'star' },
  { kind: 'heart', color: 'purple', name: 'heart' },
];

export default [
  {
    id: 'ar.missing', topic: 'arithmetic', strategy: 'backward', levels: { 1: [3, 4], 2: [3, 4] },
    make(rng, grade, pts) {
      const big = grade === 2 && pts === 4;
      const a = big ? rng.int(15, 48) : rng.int(2, grade === 1 ? 9 : 19);
      const b = big ? rng.int(12, 45) : rng.int(2, grade === 1 ? (pts === 4 ? 11 : 9) : 19);
      const c = a + b;
      const form = rng.int(0, 2);
      const eq = form === 0 ? `☐ + ${b} = ${c}` : form === 1 ? `${a} + ☐ = ${c}` : `${c} − ☐ = ${a}`;
      const ans = form === 0 ? a : b;
      return {
        prompt: `Which number goes in the box?   ${eq}`,
        speech: `Which number goes in the box? ${eq.replace('☐', 'box').replace('−', 'minus').replace('+', 'plus').replace('=', 'equals')}`,
        answer: ans,
        numeric: { min: 0, max: 120, spread: 2, extra: [c + (form === 2 ? a : form === 0 ? b : a), ans + 1, ans - 1, c] },
        hints: ['What number together with the other part makes the total?', form === 2 ? `Start at ${a} and count up to ${c}.` : `Count up from ${form === 0 ? b : a} to ${c}.`],
        why: form === 2 ? `${c} − ${b} = ${a}, so the box is ${b}.` : `${a} + ${b} = ${c}, so the box is ${ans}.`,
      };
    },
  },
  {
    id: 'ar.shapes', topic: 'arithmetic', strategy: 'backward', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const [A, B, C] = rng.sample(SHAPE_SET, 3);
      const x = rng.int(2, grade === 1 ? 6 : 12), y = rng.int(1, grade === 1 ? 8 : 15);
      if (pts === 5) {
        const z = rng.int(2, 15);
        return {
          prompt: `Same shapes are the same number. What number is the ${C.name}?`,
          figure: shapeEquations([[A, '+', A, '+', A, '=', 3 * x], [A, '+', B, '=', x + y], [B, '+', C, '=', y + z]]),
          answer: z,
          numeric: { min: 0, max: 60, spread: 2, extra: [x, y, y + z - x, x + y] },
          hints: [`Three ${A.name}s make ${3 * x}. So one ${A.name} is…?`, `Then find the ${B.name} from the second line, then the ${C.name}.`],
          why: `${A.name} = ${3 * x} ÷ 3 = ${x}. ${B.name} = ${x + y} − ${x} = ${y}. ${C.name} = ${y + z} − ${y} = ${z}.`,
        };
      }
      return {
        prompt: `Same shapes are the same number. What number is the ${B.name}?`,
        figure: shapeEquations([[A, '+', A, '=', 2 * x], [A, '+', B, '=', x + y]]),
        answer: y,
        numeric: { min: 0, max: 40, spread: 2, extra: [x, x + y, 2 * x, x + y - 2 * x] },
        hints: [`Two ${A.name}s make ${2 * x}. So one ${A.name} is half of ${2 * x}.`, `Now: ${x} + ${B.name} = ${x + y}.`],
        why: `One ${A.name} is ${x}, because ${x} + ${x} = ${2 * x}. Then ${x} + ${y} = ${x + y}, so the ${B.name} is ${y}.`,
      };
    },
  },
  {
    id: 'ar.balance', topic: 'arithmetic', strategy: 'groups', levels: { 1: [4, 5], 2: [4, 5] },
    make(rng, grade, pts) {
      const big = { kind: 'circle', color: 'blue' }, small = { kind: 'square', color: 'orange' }, mid = { kind: 'triangle', color: 'green' };
      if (pts === 5) {
        const k1 = rng.int(2, 3), k2 = rng.int(2, grade === 1 ? 2 : 3), n = grade === 1 ? 1 : rng.int(1, 2);
        const ans = n * k1 * k2;
        return {
          prompt: `The balances are level. How many squares balance ${n === 1 ? 'one circle' : 'two circles'}?`,
          figure: balance([big], Array(k1).fill(mid), 0) + balance([mid], Array(k2).fill(small), 0),
          answer: ans,
          numeric: { min: 1, max: 40, spread: 2, extra: [k1 + k2, n * (k1 + k2), ans + k2, k1 * k2] },
          hints: [`One circle weighs the same as ${k1} triangles.`, `Each triangle weighs the same as ${k2} squares. Swap every triangle for squares.`],
          why: `1 circle = ${k1} triangles, and each triangle = ${k2} squares, so 1 circle = ${k1 * k2} squares.${n === 2 ? ` Two circles = ${ans} squares.` : ''}`,
        };
      }
      const k = rng.int(2, grade === 1 ? 3 : 4), n = rng.int(2, grade === 1 ? 3 : 4), ans = n * k;
      return {
        prompt: `The balance is level. How many squares will balance ${n} circles?`,
        figure: balance([big], Array(k).fill(small), 0),
        answer: ans,
        numeric: { min: 1, max: 30, spread: 2, extra: [n + k, k, ans - k, ans + k] },
        hints: [`One circle weighs the same as ${k} squares.`, `Each circle needs ${k} squares. Count by ${k}s, ${n} times.`],
        why: `Each circle = ${k} squares. ${n} circles = ${Array(n).fill(k).join(' + ')} = ${ans} squares.`,
      };
    },
  },
  {
    id: 'ar.groups', topic: 'arithmetic', strategy: 'groups', levels: { 1: [3], 2: [3, 4] },
    make(rng, grade, pts) {
      const g = grade === 1 ? rng.int(2, 4) : rng.int(3, 5), k = grade === 1 ? rng.int(2, 4) : rng.int(3, 6);
      const extra = pts === 4 ? rng.int(1, 4) : 0;
      const ans = g * k + extra;
      return {
        prompt: extra ? 'How many dots are there altogether, in the boxes and outside?' : 'How many dots are in all the boxes together?',
        figure: groups(g, k, extra),
        answer: ans,
        numeric: { min: 1, max: 60, spread: 2, extra: [g + k + extra, g * k, ans + k, ans - k] },
        hints: [`Each box has ${k} dots. Count by ${k}s.`, extra ? `Do not forget the ${extra} loose dot${extra > 1 ? 's' : ''}.` : `There are ${g} boxes.`],
        why: `${g} boxes of ${k}: ${Array(g).fill(k).join(' + ')} = ${g * k}${extra ? `, plus ${extra} more = ${ans}` : ''}.`,
      };
    },
  },
  {
    id: 'ar.dice', topic: 'arithmetic', strategy: 'count', levels: { 1: [3], 2: [3] },
    make(rng, grade) {
      const vals = Array.from({ length: grade === 1 ? 3 : 4 }, () => rng.int(1, 6));
      const ans = vals.reduce((s, v) => s + v, 0);
      return {
        prompt: 'How many dots are on the dice altogether?',
        figure: diceRow(vals),
        answer: ans,
        numeric: { min: 2, max: 30, spread: 2, extra: [ans + 1, ans - 1, ans + 2] },
        hints: ['Count the dots on the first die, then count on.', 'Look for two dice that make 10 together.'],
        why: `${vals.join(' + ')} = ${ans}.`,
      };
    },
  },
  {
    id: 'ar.biggestsum', topic: 'arithmetic', strategy: 'eliminate', levels: { 1: [4], 2: [4] },
    make(rng, grade) {
      const most = rng.chance(0.6);
      const target = grade === 1 ? rng.int(10, 16) : rng.int(40, 80);
      const exprs = [];
      const used = new Set();
      while (exprs.length < 5) {
        const total = target + rng.int(-3, 3);
        if (used.has(total)) continue;
        const a = rng.int(Math.max(1, Math.floor(total / 4)), Math.floor(total * 0.75));
        if (a <= 0 || total - a <= 0) continue;
        used.add(total);
        exprs.push({ a, b: total - a, total });
      }
      const ans = exprs.reduce((m, e) => (most ? (e.total > m.total ? e : m) : (e.total < m.total ? e : m)));
      const f = (e) => `${e.a} + ${e.b}`;
      return {
        prompt: `Which sum is the ${most ? 'largest' : 'smallest'}?`,
        answer: ans,
        distractors: exprs.filter((e) => e !== ans),
        key: (e) => f(e), fmt: f,
        speakChoice: (e) => `${e.a} plus ${e.b}`,
        hints: ['Work out each sum. Write the answers down.', most ? 'Then pick the biggest total.' : 'Then pick the smallest total.'],
        why: exprs.map((e) => `${f(e)} = ${e.total}`).join(', ') + `. The ${most ? 'largest' : 'smallest'} is ${f(ans)}.`,
      };
    },
  },
];
