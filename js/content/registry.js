// Template registry and question builder.
//
// A template describes one *kind* of problem. `make(rng, grade, points)` returns a raw problem:
//   { prompt, speech?, figure?, answer, hints:[..], why, strategy?,
//     numeric?: { min, max, spread, step, extra:[...] }      -> 5 sorted numeric choices, answer position balanced
//     distractors?: [...]                                    -> answer + 4 distractors, shuffled
//     fmt?: v => string,  svgChoice?: v => svg, key?: v => string, speakChoice?: v => string }
//
// A question id is "templateId~seed~grade~points", so any question can be rebuilt exactly (for review / resume).
import { makeRng, hashString } from '../core/rng.js';

const TEMPLATES = new Map();

export function register(list) {
  for (const t of list) {
    if (TEMPLATES.has(t.id)) throw new Error('Duplicate template id ' + t.id);
    if (!t.topic || !t.levels || typeof t.make !== 'function') throw new Error('Bad template ' + t.id);
    TEMPLATES.set(t.id, t);
  }
}

export const allTemplates = () => [...TEMPLATES.values()];
export const getTemplate = (id) => TEMPLATES.get(id);

export function templatesFor({ topic, grade, points }) {
  return allTemplates().filter((t) => (!topic || t.topic === topic) && (t.levels[grade] || []).includes(points));
}

export function questionId(templateId, seed, grade, points) {
  return `${templateId}~${seed}~${grade}~${points}`;
}

export function parseId(id) {
  const [templateId, seed, grade, points] = String(id).split('~');
  return { templateId, seed: Number(seed), grade: Number(grade), points: Number(points) };
}

/** Pick 4 numeric distractors and return 5 values sorted ascending (contest style).
 *  The number of distractors below the answer is drawn uniformly, so the answer letter is balanced. */
export function numericChoices(rng, correct, { min = 0, max = 9999, spread = 3, step = 1, extra = [] } = {}) {
  const ok = (v) => Number.isInteger(v) && v !== correct && v >= min && v <= max;
  const extras = [...new Set(extra.filter(ok))];
  const near = new Set();
  for (let d = 1; d <= spread * 2 + 4; d++) for (const s of [-1, 1]) { const v = correct + s * d * step; if (ok(v)) near.add(v); }
  extras.forEach((e) => near.delete(e));
  const below = (arr) => arr.filter((v) => v < correct), above = (arr) => arr.filter((v) => v > correct);
  const nBelowAvail = below(extras).length + below([...near]).length;
  const nAboveAvail = above(extras).length + above([...near]).length;
  let k = rng.int(0, 4);
  k = Math.min(k, nBelowAvail);
  if (4 - k > nAboveAvail) k = 4 - nAboveAvail;
  if (k < 0 || k > nBelowAvail) throw new Error(`Cannot build numeric choices for ${correct}`);
  const take = (ex, nr, n) => {
    const out = rng.shuffle(ex).slice(0, n);
    const pool = nr.sort((a, b) => Math.abs(a - correct) - Math.abs(b - correct)).slice(0, Math.max(n * 2, 2));
    const shuffled = rng.shuffle(pool);
    while (out.length < n && shuffled.length) out.push(shuffled.shift());
    return out;
  };
  const values = [...take(below(extras), below([...near]), k), correct, ...take(above(extras), above([...near]), 4 - k)];
  return values.sort((a, b) => a - b);
}

export function createQuestion(templateId, seed, grade, points) {
  const t = TEMPLATES.get(templateId);
  if (!t) throw new Error('Unknown template ' + templateId);
  const rng = makeRng(hashString(`${templateId}|${seed}|${grade}|${points}`));
  const raw = t.make(rng, grade, points);
  const key = raw.key || ((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v)));
  let values;
  if (raw.numeric) {
    values = numericChoices(rng, raw.answer, raw.numeric);
  } else {
    const seen = new Set([key(raw.answer)]);
    const ds = [];
    for (const d of raw.distractors || []) { const k = key(d); if (!seen.has(k)) { seen.add(k); ds.push(d); } }
    if (ds.length < 4) throw new Error(`${templateId}: needs 4 distinct distractors, got ${ds.length}`);
    values = raw.keepOrder ? [raw.answer, ...ds.slice(0, 4)] : rng.shuffle([raw.answer, ...rng.shuffle(ds).slice(0, 4)]);
    if (raw.sortBy) values.sort((a, b) => raw.sortBy(a) - raw.sortBy(b));
  }
  const answer = values.findIndex((v) => key(v) === key(raw.answer));
  const fmt = raw.fmt || String;
  const choices = values.map((v) => ({
    text: raw.svgChoice ? null : fmt(v),
    svg: raw.svgChoice ? raw.svgChoice(v) : null,
    speech: raw.speakChoice ? raw.speakChoice(v) : fmt(v),
  }));
  return {
    id: questionId(templateId, seed, grade, points),
    templateId, seed, grade, points,
    topic: t.topic,
    strategy: raw.strategy || t.strategy || 'think',
    prompt: raw.prompt,
    speech: raw.speech || raw.prompt,
    figure: raw.figure || null,
    choices, answer,
    hints: raw.hints,
    why: raw.why,
  };
}

const cache = new Map();
export function questionFromId(id) {
  if (cache.has(id)) return cache.get(id);
  const { templateId, seed, grade, points } = parseId(id);
  const q = createQuestion(templateId, seed, grade, points);
  if (cache.size > 400) cache.clear();
  cache.set(id, q);
  return q;
}
