import { blocks, numberLine, cards } from '../svg.js';

const twoDigitFrom = (digits) => {
  const out = [];
  for (const a of digits) for (const b of digits) if (a !== b || digits.filter((d) => d === a).length > 1) {
    if (a !== 0) out.push(a * 10 + b);
  }
  return out;
};

export default [
  {
    id: 'num.blocks', topic: 'numbers', strategy: 'groups', levels: { 1: [3], 2: [3, 4] },
    make(rng, grade, pts) {
      const tens = grade === 1 ? rng.int(1, 4) : rng.int(2, 7);
      const ones = pts === 4 ? rng.int(11, 15) : rng.int(grade === 1 ? 1 : 0, 9);
      const ans = tens * 10 + ones;
      return {
        prompt: 'Each long bar is 10. Each small square is 1. What number do the blocks show?',
        figure: blocks(tens, ones),
        answer: ans,
        numeric: { min: 1, max: 99, spread: 3, extra: [ones % 10 * 10 + tens, tens + ones, ans + 10, ans - 10, tens * 10 + (ones % 10)] },
        hints: ['Count the long bars by tens: 10, 20, 30…', 'Then count on the small squares one at a time.'],
        why: ones > 9
          ? `${tens} bars make ${tens * 10}. There are ${ones} small squares — that is 1 more ten and ${ones - 10} ones. ${tens * 10} + ${ones} = ${ans}.`
          : `${tens} bars make ${tens * 10}. Then ${ones} more ones make ${ans}.`,
      };
    },
  },
  {
    id: 'num.tenmore', topic: 'numbers', strategy: 'think', levels: { 1: [3], 2: [3] },
    make(rng, grade) {
      const more = rng.chance(0.6);
      const big = grade === 2 && rng.chance(0.5);
      const jump = big ? 20 : 10;
      const n = more ? rng.int(grade === 1 ? 11 : 21, grade === 1 ? 79 : 79) : rng.int(jump + 1, grade === 1 ? 89 : 99);
      const ans = more ? n + jump : n - jump;
      return {
        prompt: `Which number is ${jump} ${more ? 'more' : 'less'} than ${n}?`,
        answer: ans,
        numeric: { min: 0, max: 120, spread: 2, extra: [more ? n + 1 : n - 1, more ? n - jump : n + jump, ans + 1, ans - 1, more ? n + jump / 10 * 1 + 1 : n - 2] },
        hints: [`${jump} ${more ? 'more' : 'less'} changes the tens digit.`, 'The ones digit stays the same.'],
        why: `${n} ${more ? '+' : '−'} ${jump} = ${ans}. The tens digit changes and the ones digit stays ${n % 10}.`,
      };
    },
  },
  {
    id: 'num.compare', topic: 'numbers', strategy: 'eliminate', levels: { 1: [3], 2: [3] },
    make(rng, grade) {
      const most = rng.chance(0.5);
      const a = rng.int(1, grade === 1 ? 4 : 8), b = rng.int(a + 1, 9);
      const opts = new Set([a * 10 + b, b * 10 + a, a * 10 + a, b * 10 + b, (a + 1) * 10 + b, a * 10 + b - 1, b * 10 + a - 1]);
      const list = rng.sample([...opts].filter((v) => v >= 10 && v <= 99), 5);
      const ans = most ? Math.max(...list) : Math.min(...list);
      return {
        prompt: `Which number is the ${most ? 'greatest' : 'smallest'}?`,
        answer: ans,
        distractors: list.filter((v) => v !== ans),
        hints: ['Compare the tens digits first.', 'If the tens digits are the same, compare the ones.'],
        why: `${ans} has the ${most ? 'most' : 'fewest'} tens${list.some((v) => v !== ans && Math.floor(v / 10) === Math.floor(ans / 10)) ? ', and then the ' + (most ? 'most' : 'fewest') + ' ones' : ''}.`,
      };
    },
  },
  {
    id: 'num.line', topic: 'numbers', strategy: 'pattern', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const step = grade === 1 ? rng.pick([1, 2, 5]) : pts === 4 ? rng.pick([2, 5, 10]) : rng.pick([3, 4, 5, 10]);
      const start = grade === 1 ? rng.int(0, 6) * (step === 5 ? 1 : 1) : rng.int(1, 8) * (step === 10 ? 10 : 1);
      const n = 6;
      const q = rng.int(3, 5);
      const labels = Array.from({ length: n }, (_, i) => start + i * step);
      let shown;
      if (pts === 5) shown = labels.map((v, i) => (i === 0 || i === 2 ? v : null));
      else shown = labels.map((v, i) => (i < 2 ? v : null));
      const ans = labels[q];
      return {
        prompt: 'The marks on the number line are evenly spaced. Which number belongs at the "?"',
        figure: numberLine(shown, q),
        answer: ans,
        numeric: { min: 0, max: 200, spread: 2, extra: [start + q, labels[q - 1], start + (q + 1) * step, ans + 1, pts === 5 ? start + q * 2 * step : ans - 1] },
        hints: [pts === 5 ? 'Two jumps go from the first label to the second. How big is one jump?' : 'How much bigger is each mark than the one before?',
          `Each jump is ${step}. Count on by ${step}s to the "?".`],
        why: `Each mark is ${step} more than the last: ${labels.slice(0, q + 1).join(', ')}. So the "?" is ${ans}.`,
      };
    },
  },
  {
    id: 'num.cards', topic: 'numbers', strategy: 'list', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const withZero = grade === 2 && pts === 5;
      let digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], withZero ? 2 : 3);
      if (withZero) digits = rng.shuffle([0, ...digits]);
      const smallest = withZero || rng.chance(0.4);
      const all = twoDigitFrom(digits);
      const ans = smallest ? Math.min(...all) : Math.max(...all);
      const sorted = [...digits].sort((a, b) => a - b);
      return {
        prompt: `You can use two of these cards to make a two-digit number. What is the ${smallest ? 'smallest' : 'largest'} number you can make?`,
        speech: `The cards are ${digits.join(', ')}. You can use two of these cards to make a two-digit number. What is the ${smallest ? 'smallest' : 'largest'} number you can make?`,
        figure: cards(digits),
        answer: ans,
        numeric: { min: 1, max: 99, spread: 3, extra: [...all.filter((v) => v !== ans), withZero ? sorted[1] : sorted[0] * 10 + sorted[0]] },
        hints: [smallest ? 'Put the smallest digit you are allowed in the tens place.' : 'Put the biggest digit in the tens place.',
          withZero ? 'A two-digit number cannot start with 0!' : 'Then choose the best digit for the ones place.'],
        why: withZero
          ? `0 cannot go first, so the tens digit is ${sorted[1]}. The smallest ones digit is 0. The answer is ${ans}.`
          : `The ${smallest ? 'smallest' : 'biggest'} digit goes in the tens place, the next one in the ones place: ${ans}.`,
      };
    },
  },
  {
    id: 'num.digitsum', topic: 'numbers', strategy: 'list', levels: { 2: [5] },
    make(rng) {
      const s = rng.int(4, 13);
      const list = [];
      for (let n = 10; n <= 99; n++) if (Math.floor(n / 10) + (n % 10) === s) list.push(n);
      const ans = list.length;
      return {
        prompt: `How many two-digit numbers have digits that add up to ${s}? (For example, ${list[0]}: ${Math.floor(list[0] / 10)} + ${list[0] % 10} = ${s}.)`,
        answer: ans,
        numeric: { min: 1, max: 20, spread: 2, extra: [ans + 1, ans - 1, s, s + 1] },
        hints: ['Make a list. Start with tens digit 1, then 2, then 3…', 'For each tens digit there is only one ones digit that works. It must be 0 to 9.'],
        why: `The numbers are ${list.join(', ')}. That is ${ans} numbers.`,
      };
    },
  },
];
