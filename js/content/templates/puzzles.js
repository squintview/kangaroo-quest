// Hand-written puzzles in the style of the hardest contest questions. Every answer was worked out and
// is double-checked in tests/content.test.js where it can be computed.
import { rawSvg, polygon, polyomino, text, INK, COLORS } from '../svg.js';

const line = (x1, y1, x2, y2, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;

export function fanFigure(k) {
  const A = [150, 14], B = [18, 196], C = [282, 196];
  let body = polygon([A, B, C], '#fff7d6');
  for (let i = 1; i <= k; i++) { const x = B[0] + ((C[0] - B[0]) * i) / (k + 1); body += line(A[0], A[1], x, 196); }
  return rawSvg(300, 210, body, 'A triangle with lines');
}
const squareDiagonals = () => rawSvg(220, 220, `<rect x="10" y="10" width="200" height="200" fill="#e8f0ff" stroke="${INK}" stroke-width="3"/>${line(10, 10, 210, 210)}${line(210, 10, 10, 210)}`, 'A square with two diagonals');
const rect2x2 = () => rawSvg(260, 180, `<rect x="10" y="10" width="240" height="160" fill="#e6f7ea" stroke="${INK}" stroke-width="3"/>${line(130, 10, 130, 170)}${line(10, 90, 250, 90)}`, 'A rectangle split into four');
const star6 = () => rawSvg(240, 250, polygon([[120, 10], [220, 183], [20, 183]], 'rgba(46,134,222,.25)') + polygon([[120, 240], [20, 67], [220, 67]], 'rgba(228,87,46,.25)'), 'A six-pointed star');
const pizza = (cuts) => {
  let body = `<circle cx="110" cy="110" r="100" fill="#f6c667" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < cuts; i++) { const a = (Math.PI * i) / cuts + 0.3; body += line(110 - 100 * Math.cos(a), 110 - 100 * Math.sin(a), 110 + 100 * Math.cos(a), 110 + 100 * Math.sin(a), 3); }
  return rawSvg(220, 220, body, 'A pizza with straight cuts');
};
const folded = () => rawSvg(330, 130, `<rect x="10" y="20" width="90" height="90" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${text(140, 65, '→', { size: 30 })}<rect x="170" y="20" width="45" height="90" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${text(240, 65, '→', { size: 30 })}<rect x="270" y="42" width="45" height="45" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="292" cy="64" r="7" fill="${INK}"/>`, 'Paper folded twice with a hole');
const fence = (n) => {
  let body = line(20, 60, 20 + (n - 1) * 60, 60, 4);
  for (let i = 0; i < n; i++) body += `<rect x="${12 + i * 60}" y="30" width="16" height="60" fill="${COLORS.orange}" stroke="${INK}" stroke-width="2"/>`;
  return rawSvg(40 + (n - 1) * 60, 100, body, 'Fence posts');
};

export const NETS = {
  cross: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]],
  block: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
  line6: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5]],
  twoTop: [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [1, 3]],
  row5: [[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4]],
};

const P = [
  { id: 'pz.fan1', topic: 'shapes', levels: { 1: [4], 2: [3] }, strategy: 'count', prompt: 'How many triangles can you find in this picture?', figure: fanFigure(1), answer: 3, distractors: [1, 2, 4, 5], sortBy: (v) => v,
    hints: ['Find the two small triangles first.', 'Is the whole big shape a triangle too?'], why: '2 small triangles + 1 big triangle = 3.' },
  { id: 'pz.fan2', topic: 'shapes', levels: { 1: [5], 2: [4] }, strategy: 'list', prompt: 'How many triangles can you find in this picture?', figure: fanFigure(2), answer: 6, distractors: [3, 4, 5, 7], sortBy: (v) => v,
    hints: ['Count the 3 small triangles. Then look for triangles made of 2 small ones.', 'Do not forget the biggest one!'], why: '3 small + 2 made of two pieces + 1 made of three pieces = 6.' },
  { id: 'pz.fan3', topic: 'shapes', levels: { 2: [5] }, strategy: 'list', prompt: 'How many triangles can you find in this picture?', figure: fanFigure(3), answer: 10, distractors: [4, 7, 8, 12], sortBy: (v) => v,
    hints: ['Number the small pieces 1, 2, 3, 4 from left to right.', 'A triangle uses pieces next to each other: 1, 2, 3, 4, 12, 23, 34, 123, 234, 1234.'], why: '4 single + 3 double + 2 triple + 1 whole = 10 triangles.' },
  { id: 'pz.squarediag', topic: 'shapes', levels: { 1: [5], 2: [5] }, strategy: 'count', prompt: 'How many triangles can you find in this square?', figure: squareDiagonals(), answer: 8, distractors: [4, 6, 10, 12], sortBy: (v) => v,
    hints: ['There are 4 small triangles.', 'Now look for triangles made of two small triangles side by side — like half of the square.'], why: '4 small triangles + 4 halves of the square (each made of 2 small ones) = 8.' },
  { id: 'pz.rect9', topic: 'shapes', levels: { 2: [5] }, strategy: 'list', prompt: 'How many rectangles can you find in this picture? (Squares count as rectangles too.)', figure: rect2x2(), answer: 9, distractors: [4, 5, 7, 8], sortBy: (v) => v,
    hints: ['Count the 4 small ones first.', 'Then the ones made of 2 pieces (there are 4), then the whole shape.'], why: '4 small + 4 made of two pieces + 1 whole = 9.' },
  { id: 'pz.star', topic: 'shapes', levels: { 2: [5] }, strategy: 'count', prompt: 'How many triangles can you find in this star?', figure: star6(), answer: 8, distractors: [2, 6, 7, 12], sortBy: (v) => v,
    hints: ['Count the small triangles at the points of the star.', 'The star is made from two big triangles. Count those too.'], why: '6 small point triangles + 2 big triangles = 8.' },
  { id: 'pz.pizza2', topic: 'shapes', levels: { 1: [3], 2: [3] }, strategy: 'count', prompt: 'A pizza is cut with straight cuts through the middle, like in the picture. How many pieces are there?', figure: pizza(2), answer: 4, distractors: [2, 3, 5, 6], sortBy: (v) => v,
    hints: ['Count the pieces one at a time.', 'Each cut through the middle makes 2 more pieces.'], why: '2 cuts through the middle make 4 pieces.' },
  { id: 'pz.pizza3', topic: 'shapes', levels: { 1: [4], 2: [3] }, strategy: 'count', prompt: 'This pizza is cut 3 times through the middle. How many pieces are there?', figure: pizza(3), answer: 6, distractors: [3, 4, 5, 8], sortBy: (v) => v,
    hints: ['Count around the pizza like a clock.', 'Each cut through the middle makes 2 pieces.'], why: '3 cuts × 2 = 6 pieces.' },
  { id: 'pz.fold', topic: 'spatial', levels: { 1: [4], 2: [4] }, strategy: 'imagine', prompt: 'A square paper is folded in half, then in half again. Then one hole is punched through all the layers. How many holes are there when you unfold it?', figure: folded(), answer: 4, distractors: [1, 2, 3, 8], sortBy: (v) => v,
    hints: ['How many layers of paper are there after two folds?', 'The hole goes through every layer.'], why: 'One fold makes 2 layers, two folds make 4 layers. The hole goes through all 4 layers, so there are 4 holes.' },
  { id: 'pz.net', topic: 'spatial', levels: { 2: [5] }, strategy: 'imagine', prompt: 'Which of these can be folded to make a cube?', answer: NETS.cross, distractors: [NETS.block, NETS.line6, NETS.twoTop, NETS.row5],
    key: (v) => JSON.stringify(v), svgChoice: (v) => polyomino(v, { cell: 13, frame: 6, color: 'green' }), speakChoice: () => 'this shape',
    hints: ['A cube has 6 faces: 4 around the middle, 1 top, 1 bottom.', 'A row of 4 can wrap around. Then you need exactly one square on top and one below — on opposite sides of the row.'], why: 'The cross shape folds into a cube: the row of 4 wraps around, one square makes the top and one makes the bottom. The others overlap or leave a hole.' },
  { id: 'pz.socks', topic: 'logic', levels: { 2: [5] }, strategy: 'think', prompt: 'A drawer has lots of red socks and lots of blue socks. In the dark, how many socks must you take out to be SURE you have two of the same color?', answer: 3, distractors: [2, 4, 5, 10], sortBy: (v) => v,
    hints: ['Think of the unluckiest way it could go.', 'With 2 socks you could get one red and one blue. What happens with the next sock?'], why: 'The first two might be different colors. The third sock must match one of them. So 3 socks.' },
  { id: 'pz.snail', topic: 'logic', levels: { 2: [5] }, strategy: 'draw', prompt: 'A snail climbs a wall 5 m tall. Each day it climbs up 3 m. Each night it slides down 2 m. On which day does it reach the top?', answer: 3, distractors: [2, 4, 5, 6], sortBy: (v) => v, fmt: (v) => `Day ${v}`,
    hints: ['Draw the wall and track the snail day by day.', 'Day 1 it reaches 3 m, then slides to 1 m. Keep going.'], why: 'Day 1: up to 3 m, slides to 1 m. Day 2: up to 4 m, slides to 2 m. Day 3: up to 5 m — the top!' },
  { id: 'pz.log', topic: 'stories', levels: { 2: [5] }, strategy: 'draw', prompt: 'It takes 2 minutes to make one cut in a log. How many minutes does it take to cut the log into 4 pieces?', answer: 6, distractors: [4, 8, 10, 2], sortBy: (v) => v,
    hints: ['Draw the log. How many cuts make 4 pieces?', 'It is NOT 4 cuts.'], why: '4 pieces need only 3 cuts. 3 × 2 = 6 minutes.' },
  { id: 'pz.log1', topic: 'stories', levels: { 1: [5] }, strategy: 'draw', prompt: 'Cutting a stick takes 5 minutes for each cut. How long does it take to cut the stick into 3 pieces?', answer: 10, distractors: [5, 15, 3, 8], sortBy: (v) => v, fmt: (v) => `${v} minutes`,
    hints: ['Draw the stick. How many cuts make 3 pieces?', 'Count the cuts, not the pieces.'], why: '3 pieces need 2 cuts. 2 × 5 = 10 minutes.' },
  { id: 'pz.family', topic: 'logic', levels: { 1: [5], 2: [4] }, strategy: 'draw', prompt: 'Ann has 2 brothers and 3 sisters. How many children are in the family?', answer: 6, distractors: [5, 7, 4, 8], sortBy: (v) => v,
    hints: ['Draw Ann first.', 'Add her brothers and her sisters. Did you count Ann?'], why: 'Ann + 2 brothers + 3 sisters = 1 + 2 + 3 = 6 children.' },
  { id: 'pz.sisters', topic: 'logic', levels: { 2: [5] }, strategy: 'draw', prompt: 'In a family there are 3 sisters. Each sister has exactly one brother. How many children are in the family?', answer: 4, distractors: [3, 5, 6, 7], sortBy: (v) => v,
    hints: ['Draw the 3 sisters.', 'Is it the same brother for all of them?'], why: 'They all share the same one brother: 3 + 1 = 4 children.' },
  { id: 'pz.riddle63', topic: 'numbers', levels: { 2: [5] }, strategy: 'check', prompt: 'I am a two-digit number. My tens digit is 3 more than my ones digit. My digits add up to 9. What number am I?', answer: 63, distractors: [36, 54, 72, 45], sortBy: (v) => v,
    hints: ['List numbers whose digits add up to 9: 18, 27, 36, 45, 54, 63…', 'Which one has a tens digit 3 more than the ones digit?'], why: '6 + 3 = 9, and 6 is 3 more than 3. The number is 63.' },
  { id: 'pz.trays', topic: 'stories', levels: { 2: [4] }, strategy: 'groups', prompt: 'Grandma needs 20 cookies. One tray holds 6 cookies. How many trays must she bake?', answer: 4, distractors: [3, 5, 2, 6], sortBy: (v) => v,
    hints: ['Count by 6s: 6, 12, 18…', 'Is 18 cookies enough?'], why: '3 trays make 18 — not enough. 4 trays make 24, which is enough. So 4 trays.' },
  { id: 'pz.digits15', topic: 'numbers', levels: { 2: [5] }, strategy: 'count', prompt: 'The pages of a book are numbered 1, 2, 3, … up to 15. How many digits are printed altogether?', answer: 21, distractors: [15, 18, 20, 24], sortBy: (v) => v,
    hints: ['Pages 1 to 9 use one digit each.', 'Pages 10 to 15 use two digits each.'], why: '9 pages × 1 digit = 9. 6 pages × 2 digits = 12. 9 + 12 = 21.' },
  { id: 'pz.ones20', topic: 'numbers', levels: { 2: [5] }, strategy: 'list', prompt: 'You write all the numbers from 1 to 20. How many times do you write the digit 1?', answer: 12, distractors: [2, 10, 11, 13], sortBy: (v) => v,
    hints: ['Look at 1, then 10 to 19.', 'Careful with 11 — it has two 1s!'], why: '1 (one time), 10 to 19 (ten numbers, each with a 1 in front), and 11 has an extra 1. 1 + 10 + 1 = 12.' },
  { id: 'pz.dayafter', topic: 'measure', levels: { 2: [4] }, strategy: 'backward', prompt: 'The day after tomorrow is Friday. What day was yesterday?', answer: 'Tuesday', distractors: ['Monday', 'Wednesday', 'Thursday', 'Saturday'], sortBy: (d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].indexOf(d),
    hints: ['If the day after tomorrow is Friday, tomorrow is Thursday.', 'So what is today? And yesterday?'], why: 'Tomorrow is Thursday, today is Wednesday, so yesterday was Tuesday.' },
  { id: 'pz.share6', topic: 'stories', levels: { 1: [5], 2: [5] }, strategy: 'draw', prompt: 'Ben has 6 more pencils than Ann. How many pencils must Ben give Ann so they both have the same number?', answer: 3, distractors: [2, 6, 12, 4], sortBy: (v) => v,
    hints: ['Try it with real numbers: Ann has 2, Ben has 8.', 'When Ben gives one away, Ben loses one AND Ann gains one.'], why: 'Each pencil Ben gives makes the gap 2 smaller. A gap of 6 closes after 3 pencils (e.g. 8 and 2 become 5 and 5).' },
  { id: 'pz.mirrorletter', topic: 'spatial', levels: { 1: [3], 2: [3] }, strategy: 'imagine', prompt: 'Which letter looks exactly the same when you look at it in a mirror standing next to it?', answer: 'A', distractors: ['F', 'G', 'R', 'L'],
    hints: ['Imagine folding each letter down the middle, from top to bottom.', 'Do the left and right halves match?'], why: 'A has the same left and right halves. F, G, R and L would look backwards.' },
  { id: 'pz.symmetry', topic: 'shapes', levels: { 2: [4] }, strategy: 'imagine', prompt: 'How many lines of symmetry does a square have? (A line of symmetry folds the shape into two matching halves.)', answer: 4, distractors: [1, 2, 3, 8], sortBy: (v) => v,
    hints: ['Fold it top to bottom and left to right.', 'Can you also fold it corner to corner?'], why: '2 lines through the middles of the sides, and 2 lines from corner to corner: 4 lines.' },
  { id: 'pz.joey', topic: 'stories', levels: { 1: [4], 2: [3] }, strategy: 'groups', prompt: 'Mother kangaroo jumps 3 meters in one jump. Baby kangaroo jumps 1 meter. Baby makes 6 jumps. How many jumps does Mother need to go just as far?', answer: 2, distractors: [1, 3, 6, 18], sortBy: (v) => v,
    hints: ['How far does Baby go in 6 jumps?', 'Count by 3s to reach that distance.'], why: 'Baby goes 6 × 1 = 6 m. Mother goes 3, 6 — just 2 jumps.' },
  { id: 'pz.fence', topic: 'stories', levels: { 1: [5], 2: [5] }, strategy: 'draw', prompt: 'There are 6 fence posts in a straight row. The posts are 2 meters apart. How far is it from the first post to the last post?', figure: fence(6), answer: 10, distractors: [8, 12, 6, 14], sortBy: (v) => v, fmt: (v) => `${v} m`,
    hints: ['Look at the gaps between the posts, not the posts.', 'How many gaps are there between 6 posts?'], why: '6 posts have 5 gaps. 5 × 2 = 10 meters.' },
  { id: 'pz.bugs', topic: 'stories', levels: { 2: [4] }, strategy: 'groups', prompt: 'A spider has 8 legs. A ladybug has 6 legs. How many legs do 2 spiders and 3 ladybugs have altogether?', answer: 34, distractors: [28, 30, 32, 36], sortBy: (v) => v,
    hints: ['Find the spider legs: 8 + 8.', 'Find the ladybug legs: 6 + 6 + 6. Then add.'], why: '2 × 8 = 16 and 3 × 6 = 18. 16 + 18 = 34.' },
  { id: 'pz.reading', topic: 'measure', levels: { 2: [5] }, strategy: 'draw', prompt: 'Kim starts a 20-page book on Monday. She reads 3 pages every day. On which day does she finish the book?', answer: 'Sunday', distractors: ['Friday', 'Saturday', 'Monday', 'Thursday'], sortBy: (d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].indexOf(d),
    hints: ['Make a table: Monday 3, Tuesday 6, Wednesday 9…', 'She finishes on the day she reaches 20 or more pages.'], why: 'Mon 3, Tue 6, Wed 9, Thu 12, Fri 15, Sat 18, Sun 21. She passes page 20 on Sunday.' },
  { id: 'pz.coins16', topic: 'measure', levels: { 1: [4], 2: [3] }, strategy: 'check', prompt: 'Ana has exactly 3 coins. Together they make 16¢. Which coins does she have?', answer: '10¢, 5¢, 1¢', distractors: ['10¢, 5¢, 5¢', '5¢, 5¢, 5¢', '10¢, 1¢, 1¢', '10¢, 10¢, 1¢'],
    hints: ['Try each answer: add up the coins.', 'Which one makes exactly 16¢?'], why: '10 + 5 + 1 = 16. The others make 20¢, 15¢, 12¢ and 21¢.' },
];

export default P.map((p) => ({
  id: p.id, topic: p.topic, levels: p.levels, strategy: p.strategy,
  make() {
    const { id, topic, levels, ...raw } = p;
    return { ...raw };
  },
}));
