// Choosing questions: adaptive point level, variety, daily quest, topic practice, mock contest, review.
import { templatesFor, questionId, parseId, TOPICS } from '../content/index.js';
import { topicStats, expectedPoints, dueReviews } from './progress.js';
import { dayKey } from '../core/util.js';

const newSeed = (rng) => rng.int(1, 2147483000);

export function choosePoints(rng, rating) {
  const exp = expectedPoints(rating);
  const pts = [3, 4, 5];
  return rng.weighted(pts, pts.map((p) => Math.exp(-((p - exp) ** 2) / 0.7)));
}

/** Templates used recently, so the child does not see the same kind of question again and again. */
function recentTemplates(state, n = 30) {
  return new Set(state.history.slice(-n).map((h) => parseId(h.id).templateId));
}

export function pickQuestion(state, rng, { grade, topic = null, points = null, avoid = new Set() }) {
  const pts = points ?? choosePoints(rng, topicStats(state, topic || 'numbers').rating);
  // Prefer the requested level, then nearby levels (some topics have no 5-point grade 1 questions).
  const order = [...new Set([pts, pts === 5 ? 4 : pts + 1, pts === 3 ? 4 : pts - 1, 3, 4, 5])];
  const recent = recentTemplates(state);
  const levels = order.map((p) => ({ p, all: templatesFor({ topic, grade, points: p }) })).filter((x) => x.all.length);
  if (!levels.length) throw new Error(`No questions for grade ${grade} topic ${topic}`);
  const tryPick = (filter) => {
    for (const { p, all } of levels) {
      const pool = all.filter(filter);
      if (pool.length) return questionId(rng.pick(pool).id, newSeed(rng), grade, p);
    }
    return null;
  };
  return tryPick((t) => !avoid.has(t.id) && !recent.has(t.id))
    || tryPick((t) => !avoid.has(t.id))
    || tryPick(() => true);
}

/** Weakest topic = lowest smoothed accuracy; topics never tried count as weak so they get explored. */
export function weakestTopic(state, rng) {
  const scored = TOPICS.map((t) => {
    const s = state.topics[t.id];
    const acc = s ? (s.right + 1) / (s.seen + 2) : 0.45;
    return { id: t.id, score: acc + rng.next() * 0.08 };
  });
  scored.sort((a, b) => a.score - b.score);
  return scored[0].id;
}

function fill(state, rng, n, opts, avoid, ids) {
  for (let i = 0; i < n; i++) {
    const topic = typeof opts.topic === 'function' ? opts.topic(i) : opts.topic;
    const id = pickQuestion(state, rng, { ...opts, topic, avoid });
    avoid.add(parseId(id).templateId);
    ids.push(id);
  }
}

/** About 20 minutes: review, warm-up, one focus topic, two challenge puzzles. */
export function buildQuest(state, rng, today = dayKey()) {
  const grade = state.profile.grade;
  const ids = [], avoid = new Set();
  const due = dueReviews(state, today).filter((r) => parseId(r.id).grade === grade).slice(0, 3);
  for (const r of due) { ids.push(r.id); avoid.add(parseId(r.id).templateId); }
  const focus = weakestTopic(state, rng);
  const warmTopics = rng.shuffle(TOPICS.map((t) => t.id).filter((t) => t !== focus));
  fill(state, rng, 4, { grade, points: 3, topic: (i) => warmTopics[i] }, avoid, ids);
  fill(state, rng, 5, { grade, topic: focus }, avoid, ids);
  const hardTopics = rng.shuffle(TOPICS.map((t) => t.id).filter((t) => t !== focus));
  fill(state, rng, 2, { grade, points: 5, topic: (i) => hardTopics[i] }, avoid, ids);
  return { ids, focus };
}

export function buildTopicSet(state, rng, topic, n = 8) {
  const ids = [];
  fill(state, rng, n, { grade: state.profile.grade, topic }, new Set(), ids);
  return ids;
}

/** 24 questions: 8 three-point, 8 four-point, 8 five-point, spread across topics, no repeated template. */
export function buildMock(state, rng) {
  const grade = state.profile.grade;
  const sections = {};
  const taken = new Set();
  // Fill the scarcest section first so every section gets 8 different templates.
  for (const points of [5, 3, 4]) {
    const pool = rng.shuffle(templatesFor({ grade, points }).filter((t) => !taken.has(t.id)));
    const used = new Map();
    const chosen = [];
    while (chosen.length < 8 && pool.length) {
      pool.sort((a, b) => (used.get(a.topic) || 0) - (used.get(b.topic) || 0));
      const t = pool.shift();
      used.set(t.topic, (used.get(t.topic) || 0) + 1);
      taken.add(t.id);
      chosen.push(t);
    }
    sections[points] = rng.shuffle(chosen).map((t) => questionId(t.id, newSeed(rng), grade, points));
  }
  return [...sections[3], ...sections[4], ...sections[5]];
}

export function buildReview(state, today = dayKey(), n = 10) {
  const grade = state.profile.grade;
  const mine = state.review.filter((r) => parseId(r.id).grade === grade);
  const due = mine.filter((r) => r.due <= today);
  const later = mine.filter((r) => r.due > today).sort((a, b) => (a.due < b.due ? -1 : 1));
  return [...due, ...later].slice(0, n).map((r) => r.id);
}
