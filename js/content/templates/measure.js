import { clock, coins, ruler } from '../svg.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const t = (mins) => { const m = ((mins % 720) + 720) % 720; const h = Math.floor(m / 60) || 12; return `${h}:${String(m % 60).padStart(2, '0')}`; };
const speakTime = (s) => { const [h, m] = s.split(':'); return m === '00' ? `${h} o'clock` : `${h} ${m}`; };

function bestCoins(amount, denoms = [25, 10, 5, 1]) {
  const best = Array(amount + 1).fill(Infinity); best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const d of denoms) if (d <= a) best[a] = Math.min(best[a], best[a - d] + 1);
  return best[amount];
}

export default [
  {
    id: 'me.clock', topic: 'measure', strategy: 'think', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const h = rng.int(1, 12);
      const m = grade === 1 ? rng.pick([0, 30]) : pts === 3 ? rng.pick([15, 30, 45, 5, 20, 40, 50]) : rng.pick([0, 15, 30, 45]);
      const now = h * 60 + m;
      if (pts === 3) {
        const ans = t(now);
        const swapped = m % 5 === 0 && m > 0 ? t((m / 5) * 60 + h * 5) : t(now + 60);
        return {
          prompt: 'What time does the clock show?', figure: clock(h, m),
          answer: ans, distractors: [t(now + 60), t(now - 60), swapped, t(now + 30), t(now - 30), t(now + 15)],
          speakChoice: speakTime,
          hints: ['The short hand shows the hour. The long red hand shows the minutes.', m === 0 ? 'The long hand on 12 means "o\'clock".' : `The long hand on ${m / 5} means ${m} minutes.${m > 30 ? ' Careful: after half past, the short hand is close to the NEXT number, but the hour has not changed yet.' : ''}`],
          why: m === 0 ? `The long hand is on 12 and the short hand is on ${h}: it is ${ans}.` : `The long hand on ${m / 5} means ${m} minutes. The short hand is just after ${h}, so it is ${ans}.`,
        };
      }
      const add = pts === 4 ? rng.pick(grade === 1 ? [60, 120, 180, 30] : [90, 150, 45, 75]) : rng.pick([105, 135, 165, 80]);
      const ans = t(now + add);
      const dur = `${Math.floor(add / 60) ? Math.floor(add / 60) + ' hour' + (add >= 120 ? 's' : '') : ''}${add % 60 ? (add >= 60 ? ' and ' : '') + (add % 60) + ' minutes' : ''}`;
      return {
        prompt: `The clock shows when a party starts. It lasts ${dur}. When does it end?`,
        figure: clock(h, m),
        answer: ans, distractors: [t(now + add + 60), t(now + add - 60), t(now + add + 30), t(now + add - 30), t(now + add - 15), t(now + add + 15)],
        speakChoice: speakTime,
        hints: [`The party starts at ${t(now)}.`, 'Add the hours first, then the minutes. 60 minutes make 1 hour.'],
        why: `${t(now)} plus ${dur} is ${ans}.`,
      };
    },
  },
  {
    id: 'me.calendar', topic: 'measure', strategy: 'pattern', levels: { 1: [3, 4], 2: [4, 5] },
    make(rng, grade, pts) {
      const d0 = rng.int(0, 6);
      if (pts === 3) {
        const yest = rng.chance(0.5);
        const ans = DAYS[(d0 + (yest ? 2 : -2) + 7) % 7];
        return {
          prompt: `${yest ? 'Yesterday' : 'Tomorrow'} was${yest ? '' : ' will be'} ${DAYS[d0]}. What day ${yest ? 'is tomorrow' : 'was yesterday'}?`.replace('Tomorrow was will be', 'Tomorrow will be'),
          answer: ans, distractors: DAYS.filter((d) => d !== ans), sortBy: (d) => DAYS.indexOf(d),
          hints: ['Say the days of the week in order.', `First find today. ${yest ? 'Today is the day after ' + DAYS[d0] : 'Today is the day before ' + DAYS[d0]}.`],
          why: `Today is ${DAYS[(d0 + (yest ? 1 : -1) + 7) % 7]}, so ${yest ? 'tomorrow' : 'yesterday'} is ${ans}.`,
        };
      }
      if (pts === 4) {
        const n = grade === 1 ? rng.int(2, 9) : rng.int(8, 20);
        const ans = DAYS[(d0 + n) % 7];
        return {
          prompt: `Today is ${DAYS[d0]}. What day of the week will it be in ${n} days?`,
          answer: ans, distractors: DAYS.filter((d) => d !== ans), sortBy: (d) => DAYS.indexOf(d),
          hints: ['After 7 days it is the same day of the week again.', n >= 7 ? `${n} days is ${Math.floor(n / 7)} week${n >= 14 ? 's' : ''} and ${n % 7} more days.` : 'Count the days forward on your fingers.'],
          why: n >= 7 ? `${n} = ${Math.floor(n / 7) * 7} + ${n % 7}. After ${Math.floor(n / 7) * 7} days it is ${DAYS[d0]} again, then ${n % 7} more days is ${ans}.` : `Counting ${n} days after ${DAYS[d0]} gives ${ans}.`,
        };
      }
      const a = rng.int(1, 6), b = a + rng.int(10, 24);
      const ans = DAYS[(d0 + (b - a)) % 7];
      return {
        prompt: `In one month, the ${a}${['th', 'st', 'nd', 'rd'][a] || 'th'} is a ${DAYS[d0]}. What day of the week is the ${b}${b % 10 === 1 && b !== 11 ? 'st' : b % 10 === 2 && b !== 12 ? 'nd' : b % 10 === 3 && b !== 13 ? 'rd' : 'th'}?`,
        answer: ans, distractors: DAYS.filter((d) => d !== ans), sortBy: (d) => DAYS.indexOf(d),
        hints: [`Adding 7 days gives the same weekday: ${a}, ${a + 7}, ${a + 14}… are all ${DAYS[d0]}s.`, `Find the ${DAYS[d0]} just before the ${b}, then count on.`],
        why: `${[a, a + 7, a + 14, a + 21].filter((x) => x <= b).join(', ')} are all ${DAYS[d0]}s. Counting on from there to ${b} gives ${ans}.`,
      };
    },
  },
  {
    id: 'me.coins', topic: 'measure', strategy: 'count', levels: { 1: [3, 4], 2: [3, 4, 5] },
    make(rng, grade, pts) {
      const denoms = grade === 1 ? [1, 5, 10] : [1, 5, 10, 25];
      if (pts === 5) {
        const amount = rng.pick([18, 23, 29, 34, 37, 41, 46, 53, 62, 68, 77, 86]);
        const ans = bestCoins(amount);
        return {
          prompt: `You have lots of 1¢, 5¢, 10¢ and 25¢ coins. What is the smallest number of coins that make exactly ${amount}¢?`,
          figure: coins([1, 5, 10, 25]),
          answer: ans, numeric: { min: 1, max: 20, spread: 2, extra: [ans + 1, ans + 2, ans - 1] },
          hints: ['Use the biggest coins you can first.', 'Then make the rest with the next biggest coin.'],
          why: (() => { let r = amount; const used = []; for (const d of [25, 10, 5, 1]) while (r >= d) { used.push(d); r -= d; } return `Use the biggest coins first: ${used.join('¢ + ')}¢ = ${amount}¢. That is ${ans} coins.`; })(),
        };
      }
      const n = grade === 1 ? rng.int(3, 5) : rng.int(4, 6);
      const vals = Array.from({ length: n }, () => rng.pick(denoms)).sort((a, b) => b - a);
      const total = vals.reduce((s, v) => s + v, 0);
      if (pts === 4) {
        const price = rng.int(Math.max(1, Math.floor(total / 3)), total - 1);
        const ans = total - price;
        return {
          prompt: `You have these coins. You buy a toy that costs ${price}¢. How much money is left?`,
          figure: coins(vals),
          answer: ans, numeric: { min: 0, max: 200, spread: 3, extra: [total, total + price, ans + 1, ans - 1, ans + 5], },
          fmt: (v) => `${v}¢`,
          hints: ['First find how much money you have.', `Then take away ${price}¢.`],
          why: `The coins make ${vals.join(' + ')} = ${total}¢. ${total} − ${price} = ${ans}¢.`,
        };
      }
      return {
        prompt: 'How much money is this?', figure: coins(vals),
        answer: total, numeric: { min: 1, max: 200, spread: 3, extra: [n, total + 1, total - 1, total + 5, total - 5] },
        fmt: (v) => `${v}¢`,
        hints: ['Start with the biggest coin.', 'Count on: by 25s, then 10s, then 5s, then 1s.'],
        why: `${vals.join(' + ')} = ${total}¢.`,
      };
    },
  },
  {
    id: 'me.ruler', topic: 'measure', strategy: 'think', levels: { 1: [4], 2: [3, 4] },
    make(rng, grade, pts) {
      const a = pts === 3 ? 0 : rng.int(1, 4), len = rng.int(3, 7), b = a + len;
      return {
        prompt: 'How long is the pencil?',
        figure: ruler(Math.max(10, b + 1), a, b),
        answer: len, numeric: { min: 1, max: 12, spread: 2, extra: [b, a ? a + 1 : len + 1, len + 1, len - 1] },
        fmt: (v) => `${v} cm`,
        hints: ['Look where the pencil starts and where it ends.', a ? `It does not start at 0! Count the spaces from ${a} to ${b}.` : 'It starts at 0, so read where it ends.'],
        why: a ? `The pencil goes from ${a} to ${b}. That is ${b} − ${a} = ${len} cm.` : `The pencil starts at 0 and ends at ${b}, so it is ${len} cm long.`,
      };
    },
  },
];
