// A session is plain data so it can be saved after every tap and resumed after the iPad closes the app.
//   practice-style kinds: 'quest' | 'topic' | 'review' | 'quick'   -> instant feedback, 2 tries, hints
//   'mock'                                                        -> no feedback until the end, 75-minute timer
export const MOCK_SECONDS = 75 * 60;

export function newSession(kind, ids, { grade, now = Date.now(), topic = null, focus = null } = {}) {
  return {
    kind, ids, grade, topic, focus,
    i: 0,
    startedAt: now,
    endAt: kind === 'mock' ? now + MOCK_SECONDS * 1000 : null,
    answers: ids.map(() => ({ choice: null, wrong: [], tries: 0, ok: null, hints: 0, sec: 0, flagged: false, done: false })),
    finished: false,
  };
}

export const isMock = (s) => s.kind === 'mock';
export const current = (s) => s.answers[s.i];

export function validSession(s) {
  return s && Array.isArray(s.ids) && Array.isArray(s.answers) && s.ids.length === s.answers.length && s.ids.length > 0 &&
    Number.isInteger(s.i) && s.i >= 0 && s.i < s.ids.length && typeof s.kind === 'string';
}

/**
 * Practice answer. Returns 'correct' | 'retry' (first wrong try: show a hint) | 'reveal' (second wrong try).
 */
export function practiceAnswer(s, q, choice, sec = 0) {
  const a = current(s);
  if (a.done || a.wrong.includes(choice)) return null;
  a.tries++;
  a.sec += sec;
  a.choice = choice;
  if (choice === q.answer) { a.ok = true; a.done = true; return 'correct'; }
  a.wrong.push(choice);
  if (a.tries >= 2) { a.ok = false; a.done = true; return 'reveal'; }
  a.hints = Math.max(a.hints, 1);
  return 'retry';
}

/** Mock: just remember the choice; it can be changed until the contest is finished. */
export function mockChoose(s, choice, sec = 0) {
  const a = current(s);
  a.choice = a.choice === choice ? null : choice;
  a.sec += sec;
}

export function goTo(s, i) {
  s.i = Math.max(0, Math.min(s.ids.length - 1, i));
}

export function timeLeft(s, now = Date.now()) {
  return s.endAt ? Math.max(0, Math.round((s.endAt - now) / 1000)) : null;
}

/** Score a mock. questions[i] must match s.ids[i]. */
export function scoreMock(s, questions, now = Date.now()) {
  const byPts = { 3: 0, 4: 0, 5: 0 };
  let score = 0, correct = 0, max = 0;
  s.answers.forEach((a, i) => {
    const q = questions[i];
    max += q.points;
    a.ok = a.choice === q.answer;
    a.done = true;
    if (a.ok) { score += q.points; correct++; byPts[q.points]++; }
  });
  return { at: now, grade: s.grade, score, max, correct, byPts, sec: Math.round((Math.min(now, s.endAt || now) - s.startedAt) / 1000) };
}

export function practiceSummary(s, questions) {
  const firstTry = s.answers.filter((a) => a.ok && a.tries === 1).length;
  const secondTry = s.answers.filter((a) => a.ok && a.tries === 2).length;
  const missed = s.answers.map((a, i) => (a.done && !a.ok ? questions[i] : null)).filter(Boolean);
  return { total: s.ids.length, firstTry, secondTry, missed };
}
