// Grown-ups area: progress, coach notes, settings and backups.
import { esc, dayKey, addDays, formatClock } from '../core/util.js';
import { TOPICS, COACH_TIPS } from '../content/index.js';
import { accuracy, currentStreak, expectedPoints } from '../engine/progress.js';
import { APP_VERSION } from '../version.js';

const level = (r) => (r < 0.8 ? 'Building' : r < 1.7 ? 'Steady' : r < 2.4 ? 'Strong' : 'Contest-ready');

export function gateModal(a, b) {
  return `<h2>👪 Grown-ups only</h2><p>What is ${a} × ${b}?</p>
    <input class="answer" id="gateAnswer" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Answer">
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn" data-act="gateCheck">Enter</button></div>`;
}

function coachNotes(state) {
  const notes = [];
  const today = dayKey();
  const total = state.history.length;
  if (total < 15) {
    notes.push('Start with the daily quest each day. After a few days these notes will show which worlds need attention.');
    return notes;
  }
  const weak = TOPICS.map((t) => ({ t, s: state.topics[t.id] })).filter((x) => x.s && x.s.seen >= 6)
    .map((x) => ({ ...x, acc: accuracy(x.s) })).sort((a, b) => a.acc - b.acc);
  for (const w of weak.slice(0, 2)) if (w.acc < 60) notes.push(`<b>${esc(w.t.name)}</b> is at ${w.acc}% first-try. ${esc(COACH_TIPS[w.t.id])}`);
  const untried = TOPICS.filter((t) => !state.topics[t.id] || state.topics[t.id].seen < 3);
  if (untried.length) notes.push(`Not practiced much yet: ${untried.map((t) => esc(t.name)).join(', ')}. Use “Practice a world”.`);
  const five = Object.values(state.topics).reduce((acc, s) => ({ seen: acc.seen + s.byPts[5].seen, right: acc.right + s.byPts[5].right }), { seen: 0, right: 0 });
  if (five.seen >= 6 && five.right / five.seen < 0.4) notes.push('5-point puzzles are meant to be hard. Sit together for one or two a day: ask “what do you notice?” and let your child explain before you help.');
  const m = state.mocks;
  if (m.length >= 2) {
    const d = m[m.length - 1].score - m[m.length - 2].score;
    notes.push(`Last mock: ${m[m.length - 1].score}/96 (${d >= 0 ? '+' : ''}${d} vs the one before).`);
  } else if (total > 80 && !m.length) notes.push('Try a first mock contest on a weekend morning to practise the 75-minute pace.');
  if (state.review.length > 15) notes.push(`${state.review.length} mistakes are waiting in “Fix my mistakes”. Clearing a few each day is the fastest way to improve.`);
  const week = Array.from({ length: 7 }, (_, i) => state.days[addDays(today, -i)]?.sec || 0).reduce((a, b) => a + b, 0) / 60;
  if (week / 7 > 40) notes.push('Sessions are long. For 6–8 year olds, 20–30 focused minutes beats an hour of tired practice.');
  if (!notes.length) notes.push('Steady progress. Keep the daily quest going and add one mock contest each week as the contest gets closer.');
  return notes;
}

export function parentScreen(state, info) {
  const today = dayKey();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const mins = days.map((d) => Math.round((state.days[d]?.sec || 0) / 60));
  const maxMin = Math.max(30, ...mins);
  const week = days.slice(7).map((d) => state.days[d] || { answered: 0, right: 0 });
  const wAns = week.reduce((s, d) => s + d.answered, 0), wRight = week.reduce((s, d) => s + d.right, 0);
  const p = state.profile;

  const topicRows = TOPICS.map((t) => {
    const s = state.topics[t.id];
    if (!s) return `<tr><td>${t.icon} ${esc(t.name)}</td><td colspan="5" class="muted">Not started</td></tr>`;
    const cell = (pt) => (s.byPts[pt].seen ? `${Math.round((100 * s.byPts[pt].right) / s.byPts[pt].seen)}% <span class="muted small">(${s.byPts[pt].seen})</span>` : '—');
    return `<tr><td>${t.icon} ${esc(t.name)}</td><td>${s.seen}</td><td>${cell(3)}</td><td>${cell(4)}</td><td>${cell(5)}</td><td>${level(s.rating)} <span class="muted small">(~${expectedPoints(s.rating).toFixed(1)} pt)</span></td></tr>`;
  }).join('');

  const mockRows = state.mocks.slice(-10).reverse().map((m) => `<tr><td>${new Date(m.at).toLocaleDateString()}</td><td>Grade ${m.grade}</td><td><b>${m.score}</b> / ${m.max}</td><td>${m.byPts[3]} · ${m.byPts[4]} · ${m.byPts[5]}</td><td>${formatClock(m.sec)}</td></tr>`).join('');

  return `<div class="stack">
    <div class="btn-row" style="justify-content:space-between"><h1>👪 Grown-ups</h1><button class="btn ghost small" data-act="home">← Back to the app</button></div>

    <div class="grid three">
      <div class="card"><div class="muted small">Streak</div><div class="score-big" style="font-size:40px">🔥 ${currentStreak(state)}</div><div class="small muted">days of finished quests</div></div>
      <div class="card"><div class="muted small">Last 7 days</div><div class="score-big" style="font-size:40px">${mins.slice(7).reduce((a, b) => a + b, 0)} min</div><div class="small muted">${wAns} questions · ${wAns ? Math.round((100 * wRight) / wAns) : 0}% first try</div></div>
      <div class="card"><div class="muted small">Best mock</div><div class="score-big" style="font-size:40px">${state.mocks.length ? Math.max(...state.mocks.map((m) => m.score)) : '—'}</div><div class="small muted">out of 96 · ${state.mocks.length} taken</div></div>
    </div>

    <div class="card"><h3>Minutes per day (last 14 days)</h3>
      <div class="bars">${mins.map((m, i) => `<div><i class="${m >= 20 ? 'goal' : ''}" style="height:${Math.round((100 * m) / maxMin)}%"></i><small>${days[i].slice(8)}</small></div>`).join('')}</div>
      <p class="small muted">Green = 20+ minutes. Daily goal: about 20 minutes.</p></div>

    <div class="card"><h3>Coach notes</h3>${coachNotes(state).map((n) => `<div class="coach-note">${n}</div>`).join('')}</div>

    <div class="card" style="overflow-x:auto"><h3>Worlds</h3><p class="small muted">First-try accuracy by question value. Level shows where the adaptive engine is pitching questions.</p>
      <table><thead><tr><th>World</th><th>Answered</th><th>3-pt</th><th>4-pt</th><th>5-pt</th><th>Level</th></tr></thead><tbody>${topicRows}</tbody></table></div>

    <div class="card" style="overflow-x:auto"><h3>Mock contests</h3>${mockRows ? `<table><thead><tr><th>Date</th><th>Level</th><th>Score</th><th>Correct 3·4·5</th><th>Time</th></tr></thead><tbody>${mockRows}</tbody></table>` : '<p class="muted">No mock contests yet.</p>'}
      <p class="small muted">Scores here count points for correct answers only. They are a practice guide, not an official prediction.</p></div>

    <div class="card"><h3>Settings</h3>
      <label class="field">Child's name<input type="text" id="setName" maxlength="20" value="${esc(p.name)}" data-change="setName" autocomplete="off"></label>
      <div class="field">Level
        <div class="seg"><button class="${p.grade === 1 ? 'on' : ''}" data-act="setGrade" data-arg="1">Grade 1</button><button class="${p.grade === 2 ? 'on' : ''}" data-act="setGrade" data-arg="2">Grade 2</button></div></div>
      <label class="field">Contest date (shows a countdown)<input type="date" id="setContest" value="${esc(p.contestDate)}" data-change="setContest"></label>
      <div class="toggle-row"><span>Read every question aloud automatically</span><input type="checkbox" data-change="setRead" ${p.readAloud ? 'checked' : ''} aria-label="Read aloud automatically"></div>
      <div class="toggle-row"><span>Sound effects</span><input type="checkbox" data-change="setSound" ${p.sound ? 'checked' : ''} aria-label="Sound effects"></div>
    </div>

    <div class="card"><h3>Backup</h3>
      <p class="small muted">Progress lives only on this iPad. Save a backup now and then (for example to Files or iCloud Drive). Deleting the app from the Home Screen deletes its progress.</p>
      <div class="btn-row">
        <button class="btn soft" data-act="exportData">⬇️ Save backup</button>
        <label class="btn soft" style="cursor:pointer">⬆️ Restore backup<input type="file" accept="application/json,.json" data-change="importData" class="hidden"></label>
        <button class="btn danger" data-act="resetAsk">Reset everything</button>
      </div></div>

    <div class="card small muted">Kangaroo Quest ${APP_VERSION} · ${info.offline ? '✅ Ready to work offline' : '⚠️ Offline mode not active yet (open the app once with internet)'} · ${info.standalone ? 'Running as a Home Screen app' : 'Running in the browser'}
      <div class="btn-row" style="margin-top:10px"><button class="btn ghost small" data-act="checkUpdate">Check for updates</button></div>
      <p style="margin-top:10px">Original practice questions written for this app, in the style of the Math Kangaroo contest. Not affiliated with Math Kangaroo USA.</p></div>
  </div>`;
}

export function resetModal() {
  return `<h2>Reset everything?</h2><p>This deletes all progress, stars, mistakes and mock results on this iPad. Save a backup first if you might want it.</p>
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn danger" data-act="resetDo">Yes, reset</button></div>`;
}
