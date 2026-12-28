import { shapeRow, shapeChoice, growingSteps, COLOR_NAMES } from '../svg.js';

const KINDS = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const name = (it) => `${it.color} ${it.kind}`;
const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

function makeUnit(rng, len) {
  const kinds = rng.sample(KINDS, len), colors = rng.sample(COLOR_NAMES, len);
  const distinct = kinds.map((k, i) => ({ kind: k, color: colors[i] }));
  if (len === 3 && rng.chance(0.5)) return [distinct[0], distinct[1], distinct[1]]; // e.g. A B B
  if (len === 4 && rng.chance(0.5)) return [distinct[0], distinct[1], distinct[2], distinct[1]]; // A B C B
  return distinct;
}

export default [
  {
    id: 'pa.repeat', topic: 'patterns', strategy: 'pattern', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const len = grade === 1 ? rng.int(2, 3) : rng.int(3, 4);
      const unit = makeUnit(rng, len);
      const shown = len * 2 + rng.int(0, len - 1);
      const items = Array.from({ length: shown }, (_, i) => unit[i % len]);
      const N = pts === 3 ? shown + 1 : pts === 4 ? rng.int(10, 15) : rng.int(21, 40);
      const ans = unit[(N - 1) % len];
      const uniq = [...new Map(unit.map((u) => [name(u), u])).values()];
      const others = KINDS.filter((k) => !unit.some((u) => u.kind === k)).map((k, i) => ({ kind: k, color: COLOR_NAMES[(i + 2) % COLOR_NAMES.length] }));
      const swapped = uniq.map((u, i) => ({ kind: u.kind, color: uniq[(i + 1) % uniq.length].color }));
      const r = N % len === 0 ? len : N % len;
      return {
        prompt: pts === 3 ? 'The pattern keeps repeating. What comes next?' : `The pattern keeps repeating. What is the ${ordinal(N)} shape?`,
        speech: `The pattern is: ${items.map(name).join(', ')}, and so on. ${pts === 3 ? 'What comes next?' : `What is the ${ordinal(N)} shape?`}`,
        figure: shapeRow(items, { question: pts === 3, size: 20 }),
        answer: ans,
        distractors: [...uniq.filter((u) => name(u) !== name(ans)), ...swapped, ...others],
        key: name, svgChoice: (v) => shapeChoice(v.kind, v.color), speakChoice: name,
        hints: [`Find the group that repeats. It has ${len} shapes.`, pts === 3 ? 'Say the pattern out loud and keep going.' : `Shapes number ${len}, ${2 * len}, ${3 * len}… are the last shape of a group. Count by ${len}s to get close to ${N}.`],
        why: pts === 3
          ? `The group ${unit.map(name).join(', ')} repeats, so next is the ${name(ans)}.`
          : `The group has ${len} shapes. ${N} = ${Math.floor((N - 1) / len)} full groups (${Math.floor((N - 1) / len) * len} shapes) and then ${r} more, so it is shape ${r} in the group: the ${name(ans)}.`,
      };
    },
  },
  {
    id: 'pa.numbers', topic: 'patterns', strategy: 'pattern', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      let seq, rule;
      if (pts === 3) {
        const d = rng.pick(grade === 1 ? [1, 2, 5, 10] : [2, 3, 4, 5, 10]); const s = rng.int(1, 12);
        seq = Array.from({ length: 6 }, (_, i) => s + i * d); rule = `It goes up by ${d} each time.`;
      } else if (pts === 4 && grade === 1) {
        const d = rng.pick([2, 3, 5]); const s = 5 * d + rng.int(1, 10);
        seq = Array.from({ length: 6 }, (_, i) => s - i * d); rule = `It goes down by ${d} each time.`;
      } else if (pts === 4) {
        const a = rng.int(1, 3), b = rng.int(a + 1, 5), s = rng.int(1, 10);
        seq = [s]; for (let i = 1; i < 7; i++) seq.push(seq[i - 1] + (i % 2 ? a : b)); rule = `The jumps take turns: +${a}, +${b}, +${a}, +${b}…`;
      } else {
        if (rng.chance(0.5)) { const s = rng.int(1, 5); seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i); rule = 'The jumps grow by one each time: +1, +2, +3, +4, +5.'; }
        else { const s = rng.int(1, 3); seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 2); rule = 'Each number is double the one before.'; }
      }
      const gap = pts === 3 ? seq.length - 1 : rng.int(3, seq.length - 1);
      const shown = seq.slice(0, Math.max(gap + 1, 5)).map((v, i) => (i === gap ? '__' : v));
      const ans = seq[gap];
      const d0 = seq[1] - seq[0];
      return {
        prompt: `Which number goes in the gap?   ${shown.join(', ')}`,
        speech: `Which number goes in the gap? ${shown.map((v) => (v === '__' ? 'gap' : v)).join(', ')}`,
        answer: ans,
        numeric: { min: 0, max: 200, spread: 2, extra: [seq[gap - 1] + d0, ans + 1, ans - 1, seq[gap - 1] + (seq[gap - 1] - seq[gap - 2])] },
        hints: ['Look at how much it changes from each number to the next.', 'Write the jumps between the numbers. Is there a rule for the jumps?'],
        why: `${rule} So the gap is ${ans}.`,
      };
    },
  },
  {
    id: 'pa.growing', topic: 'patterns', strategy: 'pattern', levels: { 1: [4, 5], 2: [4, 5] },
    make(rng, grade, pts) {
      const type = rng.pick(pts === 5 ? ['stairs', 'ell'] : ['ell', 'rect', 'stairs']);
      const ask = pts === 4 ? 4 : grade === 1 ? 5 : rng.int(5, 7);
      const build = (n) => {
        const cells = [];
        if (type === 'stairs') { for (let c = 0; c < n; c++) for (let j = 0; j <= c; j++) cells.push([n - 1 - j, c]); }
        if (type === 'ell') { for (let r = 0; r < n; r++) cells.push([r, 0]); for (let c = 1; c < n; c++) cells.push([n - 1, c]); }
        if (type === 'rect') { for (let r = 0; r < 2; r++) for (let c = 0; c < n; c++) cells.push([r, c]); }
        return cells;
      };
      const count = (n) => build(n).length;
      const ans = count(ask);
      const desc = { stairs: 'Each step adds a new, taller column.', ell: 'Each step adds one square to each arm.', rect: 'Each step adds a column of 2 squares.' }[type];
      const counts = Array.from({ length: ask }, (_, i) => count(i + 1));
      return {
        prompt: `How many squares will Step ${ask} have?`,
        figure: growingSteps([build(1), build(2), build(3)]),
        answer: ans,
        numeric: { min: 1, max: 60, spread: 2, extra: [count(ask - 1), count(ask + 1), ask, ans + 1, ans - 1] },
        hints: ['Count the squares in Steps 1, 2 and 3. Write the numbers down.', 'How many squares are added each time? Keep going until Step ' + ask + '.'],
        why: `${desc} The counts are ${counts.join(', ')}. Step ${ask} has ${ans} squares.`,
      };
    },
  },
];
