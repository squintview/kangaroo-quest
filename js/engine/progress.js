// Learning model: per-topic rating, spaced review of mistakes, daily log and streaks.
import { addDays, dayKey, clamp } from '../core/util.js';

export const REVIEW_GAPS = [1, 2, 4, 8]; // days until the next review, by box

export function topicStats(state, topic) {
  if (!state.topics[topic]) state.topics[topic] = { seen: 0, right: 0, rating: 0.6, byPts: { 3: { seen: 0, right: 0 }, 4: { seen: 0, right: 0 }, 5: { seen: 0, right: 0 } } };
  return state.topics[topic];
}

/** Rating 0..3 maps to the "comfortable" point level 3..5. */
export const expectedPoints = (rating) => 3 + (rating * 2) / 3;

export function updateRating(rating, points, ok, tries) {
  const exp = expectedPoints(rating);
  let d;
  if (ok) d = (tries <= 1 ? 0.2 : 0.06) * (points >= exp ? 1.3 : 0.7);
  else d = -0.16 * (points <= exp ? 1.3 : 0.7);
  return clamp(rating + d, 0, 3);
}

function dayLog(state, key) {
  if (!state.days[key]) state.days[key] = { answered: 0, right: 0, sec: 0, quest: false };
  const keys = Object.keys(state.days).sort();
  while (keys.length > 150) delete state.days[keys.shift()];
  return state.days[key];
}

/**
 * Record one finished question.
 * ok: correct in the end; tries: attempts used (1 or 2); mode: 'practice' | 'mock' | 'review'
 */
export function recordAnswer(state, q, { ok, tries = 1, sec = 0, mode = 'practice', now = Date.now() }) {
  const today = dayKey(new Date(now));
  const firstTry = ok && tries <= 1;
  const t = topicStats(state, q.topic);
  t.seen++; t.byPts[q.points].seen++;
  if (firstTry) { t.right++; t.byPts[q.points].right++; }
  t.rating = updateRating(t.rating, q.points, ok, tries);

  state.history.push({ id: q.id, topic: q.topic, points: q.points, ok: firstTry, tries, sec: Math.min(180, Math.round(sec)), at: now, mode });
  if (state.history.length > 600) state.history.splice(0, state.history.length - 600);

  const d = dayLog(state, today);
  d.answered++; if (firstTry) d.right++; d.sec += Math.min(180, Math.round(sec));

  if (mode !== 'mock') state.stars += firstTry ? 2 : ok ? 1 : 0;

  // Spaced review: missed questions come back; reviewed ones move up a box.
  const existing = state.review.find((r) => r.id === q.id);
  if (!firstTry) {
    if (existing) { existing.box = 0; existing.due = addDays(today, 1); }
    else state.review.push({ id: q.id, box: 0, due: addDays(today, 1) });
    if (state.review.length > 80) state.review.splice(0, state.review.length - 80);
  } else if (existing) {
    existing.box++;
    if (existing.box >= REVIEW_GAPS.length) state.review = state.review.filter((r) => r !== existing);
    else existing.due = addDays(today, REVIEW_GAPS[existing.box]);
  }
}

export const dueReviews = (state, today = dayKey()) => state.review.filter((r) => r.due <= today);

export function completeQuest(state, now = Date.now()) {
  const today = dayKey(new Date(now));
  const d = dayLog(state, today);
  if (d.quest) return false;
  d.quest = true;
  const yesterday = addDays(today, -1);
  state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : state.streak.last === today ? state.streak.count : 1;
  state.streak.last = today;
  state.stars += 5;
  return true;
}

/** Streak shown to the child: still alive if the last quest was today or yesterday. */
export function currentStreak(state, today = dayKey()) {
  const { count, last } = state.streak;
  return last === today || last === addDays(today, -1) ? count : 0;
}

export function accuracy(stats) {
  return stats && stats.seen ? Math.round((100 * stats.right) / stats.seen) : null;
}

export function recordMock(state, result) {
  state.mocks.push(result);
  if (state.mocks.length > 50) state.mocks.shift();
}

export function minutesOn(state, key) {
  return Math.round((state.days[key]?.sec || 0) / 60);
}
