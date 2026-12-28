// Child-facing screens. Each returns an HTML string; main.js wires the taps (data-act).
import { esc, dayKey, daysBetween, formatClock } from '../core/util.js';
import { TOPICS, COACH_TIPS, questionFromId } from '../content/index.js';
import { currentStreak, dueReviews, accuracy } from '../engine/progress.js';
import { timeLeft, isMock } from '../engine/session.js';
import { questionCard, LETTERS } from './question.js';

export function topbar(state, view) {
  const name = state.profile.name;
  return `<button class="brand" data-act="home" aria-label="Home"><span class="logo">🦘</span><span class="name">Kangaroo Quest</span></button>
    <span class="spacer"></span>
    ${view === 'play' ? '' : `<span class="chip gold" aria-label="Stars">⭐ ${state.stars}</span><span class="chip fire" aria-label="Streak">🔥 ${currentStreak(state)}</span>`}
    ${name && view !== 'play' ? `<span class="chip">${esc(name)}</span>` : ''}
    ${view === 'play' ? '<button class="btn soft small" data-act="pause">⏸ Pause</button>' : ''}`;
}

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;

export function setupScreen(state) {
  const g = state.profile.grade;
  return `<div class="card stack" style="max-width:640px;margin:30px auto">
    <div class="center" style="font-size:80px">🦘</div>
    <h1 class="center">Welcome to Kangaroo Quest!</h1>
    <p class="center muted">A grown-up should do this part.</p>
    <label class="field">Child's first name (optional)
      <input type="text" id="setupName" maxlength="20" autocomplete="off" autocapitalize="words" value="${esc(state.profile.name)}"></label>
    <div class="field">Which Math Kangaroo level?
      <div class="seg" role="group">
        <button class="${g === 1 ? 'on' : ''}" data-act="setupGrade" data-arg="1">Grade 1</button>
        <button class="${g === 2 ? 'on' : ''}" data-act="setupGrade" data-arg="2">Grade 2</button>
      </div></div>
    <p class="small muted">You can change this later in the Grown-ups area. Progress stays on this iPad only.</p>
    <button class="btn big" data-act="setupDone">Let's go! ➜</button>
  </div>`;
}

function installHint() {
  if (!isIOS() || isStandalone()) return '';
  return `<div class="notice small"><b>📲 Install on this iPad:</b> tap the Share button <b>⬆︎</b> in Safari, then <b>“Add to Home Screen”</b>. It will open full-screen and work without the internet.</div>`;
}

export function homeScreen(state) {
  const today = dayKey();
  const s = state.session;
  const questDone = !!state.days[today]?.quest;
  const due = dueReviews(state, today).length;
  const totalReview = state.review.length;
  const hi = state.profile.name ? `Hi ${esc(state.profile.name)}!` : 'Hi there!';
  let countdown = '';
  if (state.profile.contestDate) {
    const d = daysBetween(today, state.profile.contestDate);
    if (d > 0) countdown = `<span class="countdown">🏁 ${d} day${d === 1 ? '' : 's'} until the contest</span>`;
    else if (d === 0) countdown = '<span class="countdown">🏁 Contest day — good luck! You are ready.</span>';
  }
  const resume = s ? `<div class="card" style="border:3px solid var(--primary)"><div class="btn-row" style="justify-content:space-between">
      <div><h3>${isMock(s) ? '🏆 Mock contest in progress' : '▶️ You were in the middle of practice'}</h3>
      <p class="muted">Question ${s.i + 1} of ${s.ids.length}${isMock(s) ? ` · ${formatClock(timeLeft(s))} left` : ''}</p></div>
      <div class="btn-row"><button class="btn ghost small" data-act="abandon">Stop it</button><button class="btn big" data-act="resume">Continue ➜</button></div></div></div>` : '';

  return `<div class="stack">
    ${installHint()}
    ${resume}
    <section class="hero">
      <div>
        <h1>${hi} ${questDone ? 'Quest done today! 🌟' : 'Ready for today’s quest?'}</h1>
        <p>${questDone ? 'Amazing work. You can do extra practice, or rest — your brain grows while you sleep!' : 'About 20 minutes: a warm-up, a focus world, and two tricky puzzles.'}</p>
        ${questDone ? '' : '<div class="quest-steps"><span>🔁 Fix-ups</span><span>🔥 Warm-up ×4</span><span>🎯 Focus ×5</span><span>💎 Challenge ×2</span></div>'}
        <div class="btn-row">
          <button class="btn big gold" data-act="startQuest" ${s ? 'disabled' : ''}>${questDone ? 'Do another quest' : '▶ Start quest'}</button>
          ${countdown}
        </div>
      </div>
      <div class="kanga" aria-hidden="true">🦘</div>
    </section>
    <div class="grid three">
      <button class="tile" data-act="worlds" ${s ? 'disabled' : ''}><span class="icon">🗺️</span><b>Practice a world</b><span class="muted small">Pick a topic you like or want to get better at.</span></button>
      <button class="tile" data-act="mockIntro" ${s ? 'disabled' : ''}><span class="icon">🏆</span><b>Mock contest</b><span class="muted small">24 questions · 75 minutes · just like the real thing.</span></button>
      <button class="tile" data-act="startReview" ${s || !totalReview ? 'disabled' : ''}><span class="icon">🔁</span><b>Fix my mistakes</b><span class="muted small">${totalReview ? `${totalReview} to practice${due ? ` · ${due} ready today` : ''}` : 'Nothing to fix yet!'}</span></button>
    </div>
    <div class="btn-row" style="justify-content:space-between">
      <span class="muted small">Math Kangaroo ${state.profile.grade === 1 ? 'Level 1 (grade 1)' : 'Level 2 (grade 2)'} practice · original questions</span>
      <button class="btn ghost small" data-act="parentGate">👪 Grown-ups</button>
    </div>
  </div>`;
}

export function worldsScreen(state) {
  return `<div class="stack">
    <div class="btn-row" style="justify-content:space-between"><h1>🗺️ Pick a world</h1><button class="btn ghost small" data-act="home">← Home</button></div>
    <div class="grid three">${TOPICS.map((t) => {
      const st = state.topics[t.id];
      const acc = accuracy(st);
      return `<button class="tile world" style="background:${t.color}" data-act="topicIntro" data-arg="${t.id}">
        <span class="icon">${t.icon}</span><b>${esc(t.name)}</b><span class="small muted">${esc(t.blurb)}</span>
        <span class="small">${st ? `${st.seen} answered · ${acc}% first try` : 'Not tried yet'}</span>
        <div class="meter"><span style="width:${acc ?? 0}%"></span></div></button>`;
    }).join('')}</div></div>`;
}

export function topicIntroModal(topic) {
  const t = TOPICS.find((x) => x.id === topic);
  return `<div class="center" style="font-size:64px">${t.icon}</div><h2 class="center">${esc(t.name)}</h2>
    <div class="coach-note"><b>Coach tip:</b> ${esc(COACH_TIPS[topic])}</div>
    <p class="muted">8 questions. They get harder as you get them right.</p>
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn big" data-act="startTopic" data-arg="${topic}">Start ➜</button></div>`;
}

export function mockIntroModal(state) {
  const last = state.mocks[state.mocks.length - 1];
  return `<div class="center" style="font-size:64px">🏆</div><h2 class="center">Mock contest</h2>
    <ul>
      <li>24 questions: 8 worth 3 points, 8 worth 4 points, 8 worth 5 points.</li>
      <li>75 minutes. The clock keeps going even if you leave the app.</li>
      <li>No hints and no answers until the end — just like the real contest.</li>
      <li>You can skip, go back and change answers. Tap 🚩 to mark one to check later.</li>
    </ul>
    ${last ? `<p class="muted small">Last time: ${last.score} / ${last.max} points.</p>` : ''}
    <p class="small muted">Tip for grown-ups: find a quiet table, a pencil and scrap paper. Paper is allowed in the real contest.</p>
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn big gold" data-act="startMock">Start the clock ⏱</button></div>`;
}

export function playScreen(state, q) {
  const s = state.session;
  const a = s.answers[s.i];
  const mock = isMock(s);
  const done = s.answers.filter((x) => (mock ? x.choice !== null : x.done)).length;
  const label = { quest: 'Daily quest', topic: 'World practice', review: 'Fix my mistakes', mock: 'Mock contest' }[s.kind] || 'Practice';
  const left = mock ? timeLeft(s) : null;
  const head = `<div class="q-head">
      <b>${label}</b><span class="muted">Question ${s.i + 1} of ${s.ids.length}</span><span class="grow"></span>
      ${mock ? `<span class="timer ${left < 300 ? 'low' : ''}" id="timer">${formatClock(left)}</span>` : ''}
    </div>
    <div class="progress"><span style="width:${Math.round((100 * done) / s.ids.length)}%"></span></div>`;
  if (!mock) return head + questionCard(q, a, 'practice');

  const map = s.answers.map((x, i) => `<button class="${[x.choice !== null ? 'answered' : '', x.flagged ? 'flagged' : '', i === s.i ? 'here' : ''].join(' ')}" data-act="jump" data-arg="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('');
  return `${head}${questionCard(q, a, 'mock')}
    <div class="btn-row" style="justify-content:space-between;margin-top:16px">
      <button class="btn soft" data-act="prev" ${s.i === 0 ? 'disabled' : ''}>◀ Back</button>
      <button class="btn ghost" data-act="flag">${a.flagged ? '🚩 Flagged' : '🏳️ Flag'}</button>
      ${s.i < s.ids.length - 1 ? '<button class="btn" data-act="next">Next ▶</button>' : '<button class="btn gold" data-act="finishAsk">Finish ✔</button>'}
    </div>
    <div class="card" style="margin-top:16px"><div class="btn-row" style="justify-content:space-between"><b>All questions</b><span class="small muted">${done} of 24 answered · ${s.answers.filter((x) => x.flagged).length} flagged</span><button class="btn gold small" data-act="finishAsk">Finish contest</button></div>
      <div class="qmap">${map}</div></div>`;
}

export function resultsScreen(result) {
  if (result.kind === 'mock') {
    const r = result.res;
    const rows = result.ids.map((id, i) => {
      const q = questionFromId(id), a = result.answers[i];
      const ok = a.choice === q.answer;
      return `<button class="${ok ? 'right' : 'miss'}" data-act="explain" data-arg="${i}" aria-label="Question ${i + 1} ${ok ? 'correct' : 'missed'}">${i + 1}</button>`;
    }).join('');
    const pct = Math.round((100 * r.score) / r.max);
    return `<div class="stack">
      <div class="card center celebrate">
        <div style="font-size:60px">${pct >= 75 ? '🏆' : pct >= 50 ? '🥈' : '🌱'}</div>
        <div class="score-big">${r.score} <span style="font-size:30px">/ ${r.max}</span></div>
        <p class="muted">points · ${r.correct} of 24 correct · time used ${formatClock(r.sec)}</p>
        <div class="grid three" style="margin-top:12px">
          <div class="card"><b>3-point</b><div class="score-big" style="font-size:36px">${r.byPts[3]}/8</div></div>
          <div class="card"><b>4-point</b><div class="score-big" style="font-size:36px">${r.byPts[4]}/8</div></div>
          <div class="card"><b>5-point</b><div class="score-big" style="font-size:36px">${r.byPts[5]}/8</div></div>
        </div>
        <p style="margin-top:14px">${pct >= 75 ? 'Fantastic! You are thinking like a Math Kangaroo.' : pct >= 50 ? 'Great effort! Look at the red ones to learn the tricks.' : 'Every mock makes you stronger. Let’s look at the ones you missed together.'}</p>
      </div>
      <div class="card"><h3>Look back at each question</h3><p class="small muted">Green = correct, red = missed. Tap one to see the explanation. Missed ones go into “Fix my mistakes”.</p><div class="qmap">${rows}</div></div>
      <div class="btn-row" style="justify-content:flex-end"><button class="btn big" data-act="home">Home</button></div></div>`;
  }
  const { summary } = result;
  const starsWon = summary.firstTry * 2 + summary.secondTry + (result.questBonus ? 5 : 0);
  const missedList = result.ids.map((id, i) => ({ q: questionFromId(id), a: result.answers[i], i })).filter((x) => x.a.done && !x.a.ok)
    .map(({ q, i }) => `<div class="review-item"><span>${esc(q.prompt.slice(0, 80))}${q.prompt.length > 80 ? '…' : ''}</span><button class="btn soft small" data-act="explain" data-arg="${i}">See why</button></div>`).join('');
  return `<div class="stack">
    <div class="card center celebrate">
      <div class="stars-row">${'⭐'.repeat(Math.min(10, Math.max(1, Math.round(starsWon / 3))))}</div>
      <h1>${result.kind === 'quest' ? (result.questBonus ? 'Quest complete! 🎉' : 'Extra quest complete! 🎉') : 'Practice complete! 🎉'}</h1>
      <p class="muted">${summary.firstTry} right first try · ${summary.secondTry} on the second try · ${summary.missed.length} to fix later</p>
      <p><b>+${starsWon} ⭐</b>${result.questBonus ? ' (including +5 for finishing today’s quest)' : ''}</p>
    </div>
    ${missedList ? `<div class="card"><h3>Let’s learn from these</h3>${missedList}</div>` : ''}
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="worlds">More practice</button><button class="btn big" data-act="home">Home</button></div></div>`;
}

export function explainScreen(result, i) {
  const id = result.ids[i];
  const q = questionFromId(id);
  const a = result.answers[i];
  return `<div class="stack">
    <div class="btn-row" style="justify-content:space-between"><b>Question ${i + 1} of ${result.ids.length}</b><button class="btn ghost small" data-act="backToResults">← Back to results</button></div>
    ${questionCard(q, a, 'explain')}
    <div class="btn-row" style="justify-content:space-between">
      <button class="btn soft" data-act="explain" data-arg="${i - 1}" ${i === 0 ? 'disabled' : ''}>◀ Previous</button>
      <button class="btn soft" data-act="explain" data-arg="${i + 1}" ${i >= result.ids.length - 1 ? 'disabled' : ''}>Next ▶</button>
    </div></div>`;
}

export function finishAskModal(state) {
  const s = state.session;
  const blank = s.answers.filter((a) => a.choice === null).length;
  const flagged = s.answers.filter((a) => a.flagged).length;
  return `<h2>Finish the contest?</h2>
    ${blank ? `<p>You have <b>${blank}</b> question${blank > 1 ? 's' : ''} with no answer. In the contest, a guess is better than a blank!</p>` : '<p>You answered every question. 👏</p>'}
    ${flagged ? `<p>${flagged} flagged question${flagged > 1 ? 's' : ''} to check.</p>` : ''}
    <div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Keep working</button><button class="btn gold" data-act="finishMock">Finish ✔</button></div>`;
}

export { LETTERS };
