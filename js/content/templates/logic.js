import { balance } from '../svg.js';

export const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben', 'Lily', 'Omar', 'Nora', 'Kai', 'Ella', 'Ravi', 'Lucy', 'Theo', 'Maya', 'Finn', 'Aria', 'Noah'];

function permutations(arr) {
  if (arr.length <= 1) return [arr];
  return arr.flatMap((x, i) => permutations([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]));
}

const COMPARE = {
  tall: { more: 'taller than', less: 'shorter than', most: 'tallest', least: 'shortest' },
  old: { more: 'older than', less: 'younger than', most: 'oldest', least: 'youngest' },
  fast: { more: 'faster than', less: 'slower than', most: 'fastest', least: 'slowest' },
};

const listAnd = (xs) => xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
const listOr = (xs) => xs.slice(0, -1).join(', ') + ' or ' + xs[xs.length - 1];

const FRUIT = [['🍎', 'apple'], ['🍐', 'pear'], ['🍊', 'orange'], ['🍌', 'banana'], ['🍉', 'melon'], ['🍇', 'grapes']];

export default [
  {
    id: 'lo.order', topic: 'logic', strategy: 'draw', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const n = pts === 5 ? 5 : 4;
      const people = rng.sample(NAMES, n); // people[0] is the "most"
      const w = COMPARE[rng.pick(Object.keys(COMPARE))];
      const pairs = []; for (let i = 0; i < n - 1; i++) pairs.push([people[i], people[i + 1]]);
      const clueList = (pts === 3 ? pairs : rng.shuffle(pairs)).map(([a, b]) => (pts === 3 || rng.chance(0.5) ? `${a} is ${w.more} ${b}.` : `${b} is ${w.less} ${a}.`));
      let ask, ans;
      if (pts === 5) { const pick = rng.pick(['second', 'middle', 'fourth']); ans = people[{ second: 1, middle: 2, fourth: 3 }[pick]]; ask = pick === 'middle' ? `Who is in the middle (third ${w.most})?` : `Who is the ${pick} ${w.most}?`; }
      else { const most = rng.chance(0.5); ans = most ? people[0] : people[n - 1]; ask = `Who is the ${most ? w.most : w.least}?`; }
      const distractors = people.filter((p) => p !== ans);
      if (n === 4) distractors.push('Cannot tell');
      return {
        prompt: `${clueList.join(' ')} ${ask}`,
        answer: ans, distractors,
        hints: ['Draw a line of names, from most to least.', 'Place one clue at a time. Who must come first?'],
        why: `In order from ${w.most} to ${w.least}: ${people.join(', ')}. So the answer is ${ans}.`,
      };
    },
  },
  {
    id: 'lo.assign', topic: 'logic', strategy: 'eliminate', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const n = pts === 5 ? 4 : 3;
      const kids = rng.sample(NAMES, n);
      const theme = rng.pick([
        { things: ['cat', 'dog', 'fish', 'bird'], has: 'has the', pre: 'each have a different pet' },
        { things: ['red', 'blue', 'green', 'yellow'], has: 'likes', pre: 'each like a different color' },
        { things: ['apple', 'banana', 'pear', 'plum'], has: 'eats the', pre: 'each eat a different fruit' },
      ]);
      const things = rng.sample(theme.things, n);
      const truth = rng.shuffle(things); // kids[i] has truth[i]
      const facts = [];
      kids.forEach((k, i) => things.forEach((t) => facts.push({ k, t, yes: truth[i] === t })));
      const fits = (perm, clues) => clues.every((f) => (perm[kids.indexOf(f.k)] === f.t) === f.yes);
      const perms = permutations(things);
      let clues = [];
      const pool = rng.shuffle(facts.filter((f) => (pts === 5 ? !f.yes : true)));
      for (const f of pool) { if (perms.filter((p) => fits(p, clues)).length === 1) break; clues.push(f); }
      // remove clues that are not needed
      for (const c of rng.shuffle(clues.slice())) { const rest = clues.filter((x) => x !== c); if (perms.filter((p) => fits(p, rest)).length === 1) clues = rest; }
      const say = (f) => (f.yes ? `${f.k} ${theme.has} ${f.t}.` : `${f.k} does not ${theme.has.replace('has', 'have').replace('likes', 'like').replace('eats', 'eat')} ${f.t}.`);
      const stated = new Set(clues.filter((c) => c.yes).map((c) => c.k));
      const unknown = kids.map((k, i) => ({ k, t: truth[i] })).filter((x) => !stated.has(x.k));
      const target = rng.pick(unknown.length ? unknown : kids.map((k, i) => ({ k, t: truth[i] })));
      const st = (k, t) => `${k} ${theme.has} ${t}`;
      const falseOnes = facts.filter((f) => !f.yes).map((f) => st(f.k, f.t));
      return {
        prompt: `${listAnd(kids)} ${theme.pre}: ${listOr(things)}. ${clues.map(say).join(' ')} Which sentence is true?`,
        answer: st(target.k, target.t),
        distractors: rng.shuffle(falseOnes),
        hints: ['Make a table: names on one side, choices on the other.', 'Cross out every box a clue says is impossible. Look for a row with only one box left.'],
        why: `Using the clues: ${kids.map((k, i) => st(k, truth[i])).join(', ')}.`,
      };
    },
  },
  {
    id: 'lo.weigh', topic: 'logic', strategy: 'eliminate', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const n = pts === 5 ? 4 : 3;
      const fr = rng.sample(FRUIT, n); // fr[0] heaviest
      const pairs = []; for (let i = 0; i < n - 1; i++) pairs.push([i, i + 1]);
      const pics = rng.shuffle(pairs).map(([a, b]) => (rng.chance(0.5) ? balance([{ emoji: fr[a][0] }], [{ emoji: fr[b][0] }], -1) : balance([{ emoji: fr[b][0] }], [{ emoji: fr[a][0] }], 1)));
      const heavy = rng.chance(0.6);
      const ans = heavy ? fr[0] : fr[n - 1];
      const others = fr.filter((f) => f !== ans).map((f) => f);
      const extra = FRUIT.filter((f) => !fr.includes(f));
      return {
        prompt: `The lower side of a balance is heavier. Which fruit is the ${heavy ? 'heaviest' : 'lightest'}?`,
        figure: pics.join(''),
        answer: ans, distractors: [...others, ...(n === 3 ? [['?', 'cannot tell']] : []), ...extra.slice(0, 1)],
        key: (f) => f[1], fmt: (f) => (f[0] === '?' ? 'Cannot tell' : `${f[0]} ${f[1]}`), speakChoice: (f) => f[1],
        hints: ['On each balance, the side that goes down is heavier.', `Find the fruit that is ${heavy ? 'never lighter' : 'never heavier'} than another.`],
        why: `From heaviest to lightest: ${fr.map((f) => f[1]).join(', ')}.`,
      };
    },
  },
  {
    id: 'lo.line', topic: 'logic', strategy: 'draw', levels: { 1: [4, 5], 2: [4, 5] },
    make(rng, grade, pts) {
      const name = rng.pick(NAMES);
      if (pts === 4) {
        const f = rng.int(2, grade === 1 ? 6 : 9), b = rng.int(2, grade === 1 ? 6 : 9);
        const ans = f + b - 1;
        return {
          prompt: `Children are standing in a line. ${name} is number ${f} from the front and number ${b} from the back. How many children are in the line?`,
          answer: ans, numeric: { min: 2, max: 30, spread: 2, extra: [f + b, f + b + 1, ans - 1] },
          strategy: 'draw',
          hints: ['Draw the line with dots. Mark where ' + name + ' is.', `Count ${name} only once!`],
          why: `There are ${f - 1} children in front of ${name} and ${b - 1} behind. ${f - 1} + 1 + ${b - 1} = ${ans}.`,
        };
      }
      const N = rng.int(grade === 1 ? 7 : 10, grade === 1 ? 12 : 25), k = rng.int(2, N - 2);
      const ans = N - k + 1;
      return {
        prompt: `There are ${N} children in a line. ${name} is number ${k} from the front. What number is ${name} from the back?`,
        answer: ans, numeric: { min: 1, max: 30, spread: 2, extra: [N - k, N - k + 2, k] },
        hints: ['Draw the line, or count with your fingers.', `How many children are behind ${name}? Then add ${name}.`],
        why: `${N - k} children are behind ${name}. So ${name} is number ${N - k} + 1 = ${ans} from the back.`,
      };
    },
  },
];
