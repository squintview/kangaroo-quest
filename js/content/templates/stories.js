import { NAMES } from './logic.js';

export default [
  {
    id: 'st.change', topic: 'stories', strategy: 'draw', levels: { 1: [3], 2: [3] },
    make(rng, grade) {
      const ctx = rng.pick([
        ['birds sit on a wire', 'fly away', 'land on it', 'birds'],
        ['children are on a bus', 'get off', 'get on', 'children'],
        ['frogs sit on a log', 'jump into the pond', 'climb onto the log', 'frogs'],
      ]);
      const s = grade === 1 ? rng.int(6, 12) : rng.int(15, 45), out = rng.int(2, Math.min(9, s - 1)), inn = rng.int(2, 9);
      const ans = s - out + inn;
      return {
        prompt: `${s} ${ctx[0]}. ${out} ${ctx[1]}. Then ${inn} ${ctx[2]}. How many ${ctx[3]} are there now?`,
        answer: ans, numeric: { min: 0, max: 80, spread: 2, extra: [s + out + inn, s - out - inn, s - out, ans + 1] },
        hints: [`First: ${s} take away ${out}.`, `Then add the ${inn} that come.`],
        why: `${s} − ${out} = ${s - out}. Then ${s - out} + ${inn} = ${ans}.`,
      };
    },
  },
  {
    id: 'st.compare', topic: 'stories', strategy: 'draw', levels: { 1: [3, 4], 2: [3, 4] },
    make(rng, grade, pts) {
      const [a, b] = rng.sample(NAMES, 2);
      const thing = rng.pick(['marbles', 'stickers', 'shells', 'cards']);
      const x = grade === 1 ? rng.int(3, 9) : rng.int(8, 30), d = rng.int(2, grade === 1 ? 6 : 12);
      const more = rng.chance(0.6);
      const y = more ? x + d : x - d;
      if (!more && y < 1) return this.make(rng, grade, pts);
      if (pts === 3) {
        return {
          prompt: `${a} has ${x} ${thing}. ${b} has ${d} ${more ? 'more' : 'fewer'} than ${a}. How many ${thing} does ${b} have?`,
          answer: y, numeric: { min: 0, max: 80, spread: 2, extra: [more ? x - d : x + d, d, y + 1] },
          hints: [`"${more ? 'More' : 'Fewer'}" means ${b} has ${more ? 'all of ' + a + "'s number and some extra" : 'less than ' + a}.`, `${x} ${more ? '+' : '−'} ${d}.`],
          why: `${x} ${more ? '+' : '−'} ${d} = ${y}.`,
        };
      }
      const ans = x + y;
      return {
        prompt: `${a} has ${x} ${thing}. ${b} has ${d} ${more ? 'more' : 'fewer'} than ${a}. How many ${thing} do they have together?`,
        answer: ans, numeric: { min: 1, max: 120, spread: 2, extra: [y, x + d, 2 * x + (more ? -d : d), ans + 1] },
        hints: [`First find how many ${b} has.`, `Then add ${a}'s ${x}.`],
        why: `${b} has ${x} ${more ? '+' : '−'} ${d} = ${y}. Together: ${x} + ${y} = ${ans}.`,
      };
    },
  },
  {
    id: 'st.groups', topic: 'stories', strategy: 'groups', levels: { 1: [4], 2: [4] },
    make(rng, grade) {
      const g = rng.int(3, grade === 1 ? 4 : 6), k = rng.int(2, grade === 1 ? 5 : 10), e = rng.int(1, 5);
      const take = rng.chance(0.4);
      const ans = take ? g * k - e : g * k + e;
      const ctx = rng.pick([['boxes', 'crayons', 'loose crayons'], ['bags', 'apples', 'apples in a bowl'], ['plates', 'cookies', 'cookies on a tray']]);
      return {
        prompt: take
          ? `There are ${g} ${ctx[0]} with ${k} ${ctx[1]} in each. ${e} ${ctx[1]} are taken out. How many ${ctx[1]} are left?`
          : `There are ${g} ${ctx[0]} with ${k} ${ctx[1]} in each, and ${e} ${ctx[2]}. How many ${ctx[1]} are there altogether?`,
        answer: ans, numeric: { min: 1, max: 80, spread: 2, extra: [g * k, g + k + e, take ? g * k + e : g * k - e, ans + k] },
        hints: [`Find the ${ctx[1]} in the ${ctx[0]} first: count by ${k}s, ${g} times.`, take ? `Then take away ${e}.` : `Then add the ${e} extra.`],
        why: `${g} × ${k} = ${g * k}. ${g * k} ${take ? '−' : '+'} ${e} = ${ans}.`,
      };
    },
  },
  {
    id: 'st.age', topic: 'stories', strategy: 'think', levels: { 1: [4], 2: [4, 5] },
    make(rng, grade, pts) {
      const [a, b] = rng.sample(NAMES, 2);
      if (pts === 5) {
        const x = rng.int(5, 9), y = rng.int(2, x - 1), yrs = rng.int(2, 6), target = x + y + 2 * yrs;
        return {
          prompt: `${a} is ${x} years old and ${b} is ${y}. In how many years will their ages add up to ${target}?`,
          answer: yrs, numeric: { min: 1, max: 20, spread: 2, extra: [target - x - y, yrs + 1, yrs - 1] },
          strategy: 'check',
          hints: ['Each year, BOTH children get one year older.', `So their total grows by 2 every year. Now it is ${x + y}.`],
          why: `Now the total is ${x + y}. Each year it grows by 2: ${Array.from({ length: yrs + 1 }, (_, i) => x + y + 2 * i).join(', ')}. That takes ${yrs} years.`,
        };
      }
      const x = rng.int(4, 8), d = rng.int(2, 5), yrs = rng.int(2, 5), older = rng.chance(0.6);
      const y = older ? x + d : x - d;
      if (y < 1) return this.make(rng, grade, pts);
      const ans = y + yrs;
      return {
        prompt: `${a} is ${x} years old. ${b} is ${d} years ${older ? 'older' : 'younger'} than ${a}. How old will ${b} be in ${yrs} years?`,
        answer: ans, numeric: { min: 1, max: 30, spread: 2, extra: [y, x + yrs, older ? x - d + yrs : x + d + yrs] },
        hints: [`First find ${b}'s age now.`, `Then count on ${yrs} years.`],
        why: `${b} is ${x} ${older ? '+' : '−'} ${d} = ${y} now. In ${yrs} years: ${y} + ${yrs} = ${ans}.`,
      };
    },
  },
  {
    id: 'st.legs', topic: 'stories', strategy: 'check', levels: { 1: [4, 5], 2: [4, 5] },
    make(rng, grade, pts) {
      const [two, four] = rng.pick([['hens', 'dogs'], ['ducks', 'cats'], ['ostriches', 'goats']]);
      const h = rng.int(1, grade === 1 ? 3 : 6), d = rng.int(1, grade === 1 ? 3 : 5);
      const legs = 2 * h + 4 * d;
      if (pts === 4) {
        return {
          prompt: `In a yard there are ${h} ${two} and ${d} ${four}. How many legs are there altogether?`,
          answer: legs, numeric: { min: 2, max: 60, spread: 2, extra: [h + d, 2 * (h + d), 4 * (h + d), legs + 2] },
          strategy: 'draw',
          hints: [`${two} have 2 legs and ${four} have 4 legs.`, 'Find the legs for each kind of animal, then add.'],
          why: `${h} × 2 = ${2 * h} and ${d} × 4 = ${4 * d}. Together ${legs} legs.`,
        };
      }
      const total = h + d;
      return {
        prompt: `In a yard there are ${total} animals: some ${two} and some ${four}. Altogether they have ${legs} legs. How many ${four} are there?`,
        answer: d, numeric: { min: 0, max: total + 4, spread: 2, extra: [h, total, d + 1] },
        hints: [`Pretend all ${total} animals are ${two}. How many legs would that be?`, `Each ${four.replace(/s$/, '')} adds 2 more legs than a ${two.replace(/s$/, '')}.`],
        why: `If all ${total} were ${two}: ${2 * total} legs. We have ${legs - 2 * total} more legs, and each ${four.replace(/s$/, '')} adds 2. So ${(legs - 2 * total) / 2} ${four}. Check: ${h} × 2 + ${d} × 4 = ${legs}.`,
      };
    },
  },
  {
    id: 'st.backward', topic: 'stories', strategy: 'backward', levels: { 1: [5], 2: [5] },
    make(rng, grade) {
      const n = rng.pick(NAMES);
      if (grade === 2 && rng.chance(0.5)) {
        const end = rng.int(2, 9), ate = rng.int(1, 5), start = 2 * (end + ate);
        return {
          prompt: `${n} had some cherries. ${n} gave half of them to a friend, then ate ${ate}. Now ${n} has ${end} left. How many cherries did ${n} have at the start?`,
          answer: start, numeric: { min: 1, max: 60, spread: 2, extra: [end + ate, 2 * end + ate, start + 2, end * 2] },
          hints: [`Undo the last step first: before eating ${ate}, ${n} had ${end} + ${ate}.`, 'That was half of the cherries. Double it.'],
          why: `Before eating: ${end} + ${ate} = ${end + ate}. That was half, so at the start: ${end + ate} + ${end + ate} = ${start}.`,
        };
      }
      const end = rng.int(3, grade === 1 ? 10 : 20), got = rng.int(2, 6), gave = rng.int(2, 6), start = end - got + gave;
      if (start < 1) return this.make(rng, grade);
      return {
        prompt: `${n} had some stickers. ${n} gave away ${gave}, then got ${got} new ones. Now ${n} has ${end}. How many stickers did ${n} have at the start?`,
        answer: start, numeric: { min: 0, max: 60, spread: 2, extra: [end + got + gave, end - got - gave, end + got - gave] },
        hints: ['Work backward from the end.', `Undo "got ${got}" by taking ${got} away. Undo "gave ${gave}" by adding ${gave} back.`],
        why: `${end} − ${got} = ${end - got}, then ${end - got} + ${gave} = ${start}.`,
      };
    },
  },
  {
    id: 'st.jumps', topic: 'stories', strategy: 'groups', levels: { 1: [3, 4], 2: [3, 4] },
    make(rng, grade, pts) {
      const k = rng.int(2, grade === 1 ? 5 : 6);
      if (pts === 3) {
        const j = rng.int(3, grade === 1 ? 5 : 8), N = j * k;
        return {
          prompt: `A kangaroo jumps ${k} steps every jump. It starts at step 0. How many jumps does it need to reach step ${N}?`,
          answer: j, numeric: { min: 1, max: 30, spread: 2, extra: [N - k, j + 1, j - 1, N] },
          hints: [`Count by ${k}s: ${k}, ${2 * k}, ${3 * k}…`, 'Count how many numbers you said.'],
          why: `${Array.from({ length: j }, (_, i) => (i + 1) * k).join(', ')} — that is ${j} jumps.`,
        };
      }
      const s = rng.int(1, k - 1);
      const lands = (v) => v >= s && (v - s) % k === 0;
      const j = rng.int(4, 8), ans = s + j * k;
      const ds = [];
      for (let v = ans - 6; v <= ans + 6; v++) if (v > s && !lands(v)) ds.push(v);
      return {
        prompt: `A kangaroo starts at step ${s} and always jumps ${k} steps forward. Which of these steps will it land on?`,
        answer: ans, distractors: rng.sample(ds, 4), sortBy: (v) => v,
        hints: [`List where it lands: ${s}, ${s + k}, ${s + 2 * k}…`, 'Keep going until you pass the numbers in the answers.'],
        why: `It lands on ${Array.from({ length: j + 1 }, (_, i) => s + i * k).join(', ')}. So it lands on ${ans}.`,
      };
    },
  },
];
