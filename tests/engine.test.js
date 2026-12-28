import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/rng.js';
import { questionFromId, parseId } from '../js/content/index.js';
import { freshState, loadState, saveState, sanitize, parseBackup, makeBackup, KEY } from '../js/engine/storage.js';
import { recordAnswer, completeQuest, currentStreak, dueReviews, topicStats } from '../js/engine/progress.js';
import { buildQuest, buildMock, buildTopicSet, buildReview } from '../js/engine/select.js';
import { newSession, practiceAnswer, mockChoose, scoreMock, timeLeft, goTo, MOCK_SECONDS } from '../js/engine/session.js';

const memStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const DAY = 86400000;
const T0 = new Date(2027, 0, 10, 16, 0).getTime();

test('adaptive rating survives saving and reloading (old app reset it on every load)', () => {
  const st = freshState();
  const q = questionFromId('ar.dice~5~2~3');
  for (let i = 0; i < 6; i++) recordAnswer(st, q, { ok: true, tries: 1, now: T0 });
  const r = topicStats(st, 'arithmetic').rating;
  assert.ok(r > 1.2, `rating rose to ${r}`);
  const store = memStorage();
  saveState(store, st);
  assert.equal(loadState(store).topics.arithmetic.rating, r);
});

test('a missed question is logged once and comes back for review, then graduates', () => {
  const st = freshState();
  const q = questionFromId('me.clock~9~2~3');
  recordAnswer(st, q, { ok: false, tries: 2, now: T0 });
  assert.equal(st.history.length, 1, 'no double history entries');
  assert.equal(st.review.length, 1);
  assert.equal(dueReviews(st, '2027-01-10').length, 0, 'not due the same day');
  assert.equal(dueReviews(st, '2027-01-11').length, 1, 'due tomorrow');
  let now = T0 + DAY;
  for (let i = 0; i < 4; i++) { recordAnswer(st, q, { ok: true, tries: 1, now, mode: 'review' }); now += 9 * DAY; }
  assert.equal(st.review.length, 0, 'graduated after 4 correct reviews');
});

test('second-try success earns fewer stars and still schedules a review', () => {
  const st = freshState();
  const q = questionFromId('ar.dice~6~2~3');
  recordAnswer(st, q, { ok: true, tries: 2, now: T0 });
  assert.equal(st.stars, 1);
  assert.equal(st.review.length, 1);
});

test('daily quest: about 11-14 questions, right grade, no repeated question type', () => {
  const st = freshState();
  st.profile.grade = 1;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
  const { ids } = buildQuest(st, makeRng(seed), '2027-01-10');
  assert.ok(ids.length >= 11 && ids.length <= 14);
  assert.ok(ids.every((id) => parseId(id).grade === 1));
  assert.equal(new Set(ids).size, ids.length, 'no duplicate questions');
  const perTemplate = {};
  ids.forEach((id) => { const t = parseId(id).templateId; perTemplate[t] = (perTemplate[t] || 0) + 1; });
  assert.ok(Object.values(perTemplate).every((n) => n <= 2), `a question type appears at most twice: ${JSON.stringify(perTemplate)}`);
  ids.forEach((id) => questionFromId(id));
  }
});

test('mock contest: 24 questions, 8 per point level, varied topics, scores 96 when perfect', () => {
  for (const grade of [1, 2]) {
    const st = freshState(); st.profile.grade = grade;
    const ids = buildMock(st, makeRng(grade * 7));
    assert.equal(ids.length, 24);
    const pts = ids.map((id) => parseId(id).points);
    assert.deepEqual(pts, [...Array(8).fill(3), ...Array(8).fill(4), ...Array(8).fill(5)]);
    assert.equal(new Set(ids.map((id) => parseId(id).templateId)).size, 24, 'no repeated template');
    for (const p of [3, 4, 5]) {
      const topics = new Set(ids.filter((id) => parseId(id).points === p).map((id) => questionFromId(id).topic));
      assert.ok(topics.size >= 5, `grade ${grade} ${p}-pt section covers ${topics.size} topics`);
    }
    const qs = ids.map(questionFromId);
    const s = newSession('mock', ids, { grade, now: T0 });
    qs.forEach((q, i) => { goTo(s, i); mockChoose(s, q.answer); });
    const res = scoreMock(s, qs, T0 + 1000);
    assert.equal(res.score, 96); assert.equal(res.correct, 24);
  }
});

test('mock timer counts down from 75 minutes using wall-clock time (survives the app being closed)', () => {
  const s = newSession('mock', buildMock(freshState(), makeRng(3)), { grade: 2, now: T0 });
  assert.equal(timeLeft(s, T0), MOCK_SECONDS);
  assert.equal(timeLeft(s, T0 + 10 * 60000), MOCK_SECONDS - 600);
  assert.equal(timeLeft(s, T0 + 2 * 3600000), 0);
  const roundTrip = JSON.parse(JSON.stringify(s));
  assert.equal(timeLeft(roundTrip, T0 + 60000), MOCK_SECONDS - 60);
});

test('practice: first wrong try gives a retry with a hint, second wrong try reveals', () => {
  const q = questionFromId('ar.dice~1~2~3');
  const s = newSession('quick', [q.id], { grade: 2 });
  const wrong = (q.answer + 1) % 5, wrong2 = (q.answer + 2) % 5;
  assert.equal(practiceAnswer(s, q, wrong), 'retry');
  assert.equal(practiceAnswer(s, q, wrong), null, 'same wrong choice cannot be tapped twice');
  assert.equal(practiceAnswer(s, q, wrong2), 'reveal');
  assert.equal(practiceAnswer(s, q, q.answer), null, 'no answering after reveal');
  const s2 = newSession('quick', [q.id], { grade: 2 });
  assert.equal(practiceAnswer(s2, q, q.answer), 'correct');
});

test('streak counts consecutive days of finished quests', () => {
  const st = freshState();
  completeQuest(st, T0); completeQuest(st, T0 + 1000);
  assert.equal(st.streak.count, 1, 'once per day');
  completeQuest(st, T0 + DAY);
  assert.equal(currentStreak(st, '2027-01-11'), 2);
  assert.equal(currentStreak(st, '2027-01-13'), 0, 'broken after a missed day');
  completeQuest(st, T0 + 3 * DAY);
  assert.equal(st.streak.count, 1);
});

test('backup import is validated and cleaned', () => {
  assert.throws(() => parseBackup('{"points": 5}'));
  assert.throws(() => parseBackup('not json'));
  const st = freshState();
  st.profile.name = 'Sam';
  recordAnswer(st, questionFromId('ar.dice~2~2~3'), { ok: true, now: T0 });
  const back = parseBackup(makeBackup(st));
  assert.equal(back.profile.name, 'Sam');
  assert.equal(back.history.length, 1);
  const evil = sanitize({ profile: { name: '<img src=x onerror=alert(1)>' }, history: [{ id: '<script>' }], stars: 'lots' });
  assert.ok(!evil.profile.name.includes('<'));
  assert.equal(evil.history.length, 0);
  assert.equal(evil.stars, 0);
});

test('topic practice and review sets build', () => {
  const st = freshState();
  const ids = buildTopicSet(st, makeRng(4), 'spatial');
  assert.equal(ids.length, 8);
  assert.ok(ids.every((id) => questionFromId(id).topic === 'spatial'));
  recordAnswer(st, questionFromId(ids[0]), { ok: false, tries: 2, now: T0 });
  assert.deepEqual(buildReview(st, '2027-01-12'), [ids[0]]);
});

test('storage key is versioned', () => assert.equal(KEY, 'kq27.v1'));
