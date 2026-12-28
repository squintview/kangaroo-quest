// Persistent state. One JSON object in localStorage, validated on load and on import.
export const KEY = 'kq27.v1';
const ID_RE = /^[a-z0-9.]+~\d+~[12]~[345]$/;

export function freshState() {
  return {
    version: 1,
    profile: { name: '', grade: 2, readAloud: false, sound: true, setupDone: false, contestDate: '' },
    topics: {},        // topicId -> { seen, right, rating, byPts: { 3: {seen,right}, 4: {...}, 5: {...} } }
    history: [],       // [{ id, topic, points, ok, tries, sec, at, mode }]
    review: [],        // [{ id, box, due }]
    days: {},          // 'YYYY-MM-DD' -> { answered, right, sec, quest }
    streak: { count: 0, last: '' },
    stars: 0,
    mocks: [],         // [{ at, grade, score, max, byPts, sec, correct }]
    session: null,     // in-progress session, so the iPad can close the app and resume
  };
}

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const num = (x, d = 0, lo = -Infinity, hi = Infinity) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
const str = (x, max = 40) => (typeof x === 'string' ? x.slice(0, max) : '');
const day = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');

/** Clean any object into a valid state. Unknown fields are dropped, bad values are replaced. */
export function sanitize(x) {
  const s = freshState();
  if (!isObj(x)) return s;
  const p = isObj(x.profile) ? x.profile : {};
  s.profile = {
    name: str(p.name, 24).replace(/[<>]/g, ''),
    grade: p.grade === 1 ? 1 : 2,
    readAloud: !!p.readAloud,
    sound: p.sound !== false,
    setupDone: !!p.setupDone,
    contestDate: day(p.contestDate),
  };
  if (isObj(x.topics)) {
    for (const [k, v] of Object.entries(x.topics)) {
      if (!/^[a-z]+$/.test(k) || !isObj(v)) continue;
      const byPts = {};
      for (const pt of [3, 4, 5]) { const b = isObj(v.byPts) && isObj(v.byPts[pt]) ? v.byPts[pt] : {}; byPts[pt] = { seen: num(b.seen, 0, 0), right: num(b.right, 0, 0) }; }
      s.topics[k] = { seen: num(v.seen, 0, 0), right: num(v.right, 0, 0), rating: num(v.rating, 0.6, 0, 3), byPts };
    }
  }
  if (Array.isArray(x.history)) {
    s.history = x.history.filter((h) => isObj(h) && ID_RE.test(h.id)).slice(-600).map((h) => ({
      id: h.id, topic: str(h.topic, 20), points: num(h.points, 3, 3, 5), ok: !!h.ok, tries: num(h.tries, 1, 0, 2), sec: num(h.sec, 0, 0, 600), at: num(h.at, 0, 0), mode: str(h.mode, 12),
    }));
  }
  if (Array.isArray(x.review)) s.review = x.review.filter((r) => isObj(r) && ID_RE.test(r.id) && day(r.due)).slice(-80).map((r) => ({ id: r.id, box: num(r.box, 0, 0, 4), due: r.due }));
  if (isObj(x.days)) for (const [k, v] of Object.entries(x.days)) if (day(k) && isObj(v)) s.days[k] = { answered: num(v.answered, 0, 0), right: num(v.right, 0, 0), sec: num(v.sec, 0, 0), quest: !!v.quest };
  if (isObj(x.streak)) s.streak = { count: num(x.streak.count, 0, 0), last: day(x.streak.last) };
  s.stars = num(x.stars, 0, 0);
  if (Array.isArray(x.mocks)) s.mocks = x.mocks.filter(isObj).slice(-50).map((m) => ({
    at: num(m.at, 0, 0), grade: m.grade === 1 ? 1 : 2, score: num(m.score, 0, 0, 96), max: num(m.max, 96, 0, 96), sec: num(m.sec, 0, 0),
    correct: num(m.correct, 0, 0, 24),
    byPts: { 3: num(m.byPts?.[3], 0, 0, 8), 4: num(m.byPts?.[4], 0, 0, 8), 5: num(m.byPts?.[5], 0, 0, 8) },
  }));
  if (isObj(x.session) && Array.isArray(x.session.ids) && x.session.ids.every((id) => ID_RE.test(id)) && Array.isArray(x.session.answers)) {
    s.session = x.session; // re-validated by the session module when resumed
  }
  return s;
}

export function loadState(storage) {
  try {
    const raw = storage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : freshState();
  } catch {
    return freshState();
  }
}

export function saveState(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

/** Parse a backup file. Throws a friendly error if it is not one. */
export function parseBackup(text) {
  let x;
  try { x = JSON.parse(text); } catch { throw new Error('That file is not a Kangaroo Quest backup.'); }
  if (!isObj(x) || x.app !== 'kangaroo-quest' || !isObj(x.state)) throw new Error('That file is not a Kangaroo Quest backup.');
  const s = sanitize(x.state);
  s.session = null;
  return s;
}

export function makeBackup(state) {
  return JSON.stringify({ app: 'kangaroo-quest', exportedAt: new Date().toISOString(), state: { ...state, session: null } }, null, 1);
}
