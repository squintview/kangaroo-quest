// App controller: owns the state, handles taps, saves after every change.
import { makeRng, randomSeed } from './core/rng.js';
import { dayKey } from './core/util.js';
import { speak, stopSpeaking } from './core/speech.js';
import { sounds } from './core/sound.js';
import { questionFromId } from './content/index.js';
import { loadState, saveState, freshState, makeBackup, parseBackup } from './engine/storage.js';
import { recordAnswer, completeQuest, recordMock } from './engine/progress.js';
import { buildQuest, buildTopicSet, buildMock, buildReview } from './engine/select.js';
import { newSession, validSession, practiceAnswer, mockChoose, goTo, timeLeft, scoreMock, practiceSummary, isMock } from './engine/session.js';
import { speechFor } from './ui/question.js';
import { topbar, setupScreen, homeScreen, worldsScreen, topicIntroModal, mockIntroModal, playScreen, resultsScreen, explainScreen, finishAskModal } from './ui/screens.js';
import { parentScreen, gateModal, resetModal } from './ui/parent.js';

const $ = (sel) => document.querySelector(sel);
const app = {
  state: loadState(localStorage),
  view: 'home',
  result: null,     // last finished session, for the results / explain screens
  explainIndex: 0,
  qStart: Date.now(),
  gate: null,
  timer: null,
  offline: false,
};
if (app.state.session && !validSession(app.state.session)) app.state.session = null;
sounds.enabled = app.state.profile.sound;

function save() {
  if (!saveState(localStorage, app.state)) toast('Could not save progress — storage is full or blocked.');
}

function toast(msg) {
  const n = document.createElement('div');
  n.className = 'toast'; n.textContent = msg;
  document.body.append(n);
  setTimeout(() => n.remove(), 2800);
}

function openModal(html) {
  $('#modal-root').innerHTML = `<div class="modal-backdrop" data-act="backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const input = $('#modal-root input');
  if (input) setTimeout(() => input.focus(), 50);
}
function closeModal() { $('#modal-root').innerHTML = ''; }

// ---------- rendering ----------
function currentQuestion() {
  const s = app.state.session;
  return s ? questionFromId(s.ids[s.i]) : null;
}

function render() {
  const { state } = app;
  if (!state.profile.setupDone) app.view = 'setup';
  if (app.view === 'play' && !state.session) app.view = 'home';
  $('#topbar').innerHTML = topbar(state, app.view);
  let html;
  switch (app.view) {
    case 'setup': html = setupScreen(state); break;
    case 'worlds': html = worldsScreen(state); break;
    case 'play': html = playScreen(state, currentQuestion()); break;
    case 'results': html = app.result ? resultsScreen(app.result) : homeScreen(state); break;
    case 'explain': html = app.result ? explainScreen(app.result, app.explainIndex) : homeScreen(state); break;
    case 'parent': html = parentScreen(state, { offline: app.offline, standalone: window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches }); break;
    default: html = homeScreen(state);
  }
  $('#app').innerHTML = html;
  syncTimer();
}

function show(view) {
  stopSpeaking();
  app.view = view;
  render();
  window.scrollTo(0, 0);
}

function showQuestion() {
  app.qStart = Date.now();
  show('play');
  if (app.state.profile.readAloud) { const q = currentQuestion(); if (q) speak(speechFor(q)); }
}

const elapsed = () => Math.min(600, (Date.now() - app.qStart) / 1000);

// ---------- mock timer: based on the wall clock, so it is right after the iPad sleeps ----------
function syncTimer() {
  const s = app.state.session;
  const need = app.view === 'play' && s && isMock(s);
  if (!need) { clearInterval(app.timer); app.timer = null; return; }
  if (app.timer) return;
  app.timer = setInterval(() => {
    const cur = app.state.session;
    if (!cur || !isMock(cur) || app.view !== 'play') { clearInterval(app.timer); app.timer = null; return; }
    const left = timeLeft(cur);
    const el = $('#timer');
    if (el) { el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.classList.toggle('low', left < 300); }
    if (left <= 0) { closeModal(); finishMock(true); }
  }, 1000);
}

// ---------- sessions ----------
function start(kind, ids, extra = {}) {
  app.state.session = newSession(kind, ids, { grade: app.state.profile.grade, ...extra });
  save();
  closeModal();
  showQuestion();
}

function finishPractice() {
  const s = app.state.session;
  const qs = s.ids.map(questionFromId);
  const summary = practiceSummary(s, qs);
  let questBonus = false;
  if (s.kind === 'quest') questBonus = completeQuest(app.state);
  app.result = { kind: s.kind, ids: s.ids, answers: s.answers, summary, questBonus };
  app.state.session = null;
  save();
  sounds.done();
  show('results');
}

function finishMock(timeUp = false) {
  const s = app.state.session;
  if (!s || !isMock(s)) return;
  const qs = s.ids.map(questionFromId);
  const res = scoreMock(s, qs);
  qs.forEach((q, i) => recordAnswer(app.state, q, { ok: s.answers[i].ok, tries: 1, sec: s.answers[i].sec, mode: 'mock' }));
  recordMock(app.state, res);
  app.result = { kind: 'mock', ids: s.ids, answers: s.answers, res };
  app.state.session = null;
  save();
  sounds.done();
  if (timeUp) toast('⏰ Time is up! Here are your results.');
  show('results');
}

function onChoose(i) {
  const s = app.state.session;
  const q = currentQuestion();
  if (!s || !q) return;
  if (isMock(s)) {
    mockChoose(s, i, elapsed());
    app.qStart = Date.now();
    save(); render();
    return;
  }
  const res = practiceAnswer(s, q, i, elapsed());
  if (!res) return;
  app.qStart = Date.now();
  const a = s.answers[s.i];
  const mode = s.kind === 'review' ? 'review' : 'practice';
  if (res === 'correct') { sounds.correct(); recordAnswer(app.state, q, { ok: true, tries: a.tries, sec: a.sec, mode }); }
  else if (res === 'reveal') { sounds.wrong(); recordAnswer(app.state, q, { ok: false, tries: 2, sec: a.sec, mode }); }
  else sounds.wrong();
  save(); render();
  if (res !== 'retry') document.querySelector('.feedback')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function move(delta, absolute = null) {
  const s = app.state.session;
  if (!s) return;
  if (isMock(s)) s.answers[s.i].sec += elapsed();
  if (absolute !== null) goTo(s, absolute);
  else if (!isMock(s) && delta > 0 && s.i === s.ids.length - 1) { finishPractice(); return; }
  else goTo(s, s.i + delta);
  save();
  showQuestion();
}

// ---------- backup ----------
async function exportData() {
  const text = makeBackup(app.state);
  const name = `kangaroo-quest-backup-${dayKey()}.json`;
  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Kangaroo Quest backup' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      app.state = parseBackup(String(r.result));
      app.state.profile.setupDone = true;
      save(); toast('Backup restored ✓'); render();
    } catch (e) { toast(e.message); }
  };
  r.readAsText(file);
}

// ---------- taps ----------
const actions = {
  home: () => show('home'),
  worlds: () => show('worlds'),
  pause: () => { if (app.state.session && isMock(app.state.session)) app.state.session.answers[app.state.session.i].sec += elapsed(); save(); show('home'); },
  resume: () => showQuestion(),
  abandon: () => openModal(`<h2>Stop this session?</h2><p>Questions already answered are saved.</p><div class="btn-row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Keep it</button><button class="btn danger" data-act="abandonDo">Stop</button></div>`),
  abandonDo: () => { const s = app.state.session; if (s && isMock(s)) { finishMock(); closeModal(); return; } app.state.session = null; save(); closeModal(); show('home'); },
  closeModal,
  backdrop: (arg, ev) => { if (ev.target.classList.contains('modal-backdrop')) closeModal(); },

  setupGrade: (g) => { app.state.profile.grade = Number(g); render(); },
  setupDone: () => {
    app.state.profile.name = ($('#setupName')?.value || '').trim().replace(/[<>]/g, '').slice(0, 20);
    app.state.profile.setupDone = true; save(); show('home');
  },

  startQuest: () => { const { ids, focus } = buildQuest(app.state, makeRng(randomSeed())); start('quest', ids, { focus }); },
  topicIntro: (topic) => openModal(topicIntroModal(topic)),
  startTopic: (topic) => start('topic', buildTopicSet(app.state, makeRng(randomSeed()), topic), { topic }),
  startReview: () => { const ids = buildReview(app.state); if (ids.length) start('review', ids); },
  mockIntro: () => openModal(mockIntroModal(app.state)),
  startMock: () => start('mock', buildMock(app.state, makeRng(randomSeed()))),

  choose: (i) => onChoose(Number(i)),
  hint: () => { const s = app.state.session, q = currentQuestion(); const a = s.answers[s.i]; a.hints = Math.min(q.hints.length, a.hints + 1); save(); render(); },
  speak: () => { const q = app.view === 'explain' ? questionFromId(app.result.ids[app.explainIndex]) : currentQuestion(); if (q) speak(speechFor(q)); },
  next: () => move(1),
  prev: () => move(-1),
  jump: (i) => move(0, Number(i)),
  flag: () => { const a = app.state.session.answers[app.state.session.i]; a.flagged = !a.flagged; save(); render(); },
  finishAsk: () => openModal(finishAskModal(app.state)),
  finishMock: () => { closeModal(); finishMock(); },

  explain: (i) => { app.explainIndex = Number(i); show('explain'); },
  backToResults: () => show('results'),

  parentGate: () => { const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 7); app.gate = a * b; openModal(gateModal(a, b)); },
  gateCheck: () => { if (Number($('#gateAnswer')?.value) === app.gate) { closeModal(); show('parent'); } else { toast('Not quite. Ask a grown-up!'); closeModal(); } },
  setGrade: (g) => {
    const grade = Number(g);
    if (grade === app.state.profile.grade) return;
    app.state.profile.grade = grade;
    if (app.state.session && app.state.session.grade !== grade) app.state.session = null;
    save(); toast(`Now practicing for grade ${grade}.`); render();
  },
  exportData: () => exportData(),
  resetAsk: () => openModal(resetModal()),
  resetDo: () => { app.state = freshState(); save(); closeModal(); app.result = null; show('setup'); },
  checkUpdate: async () => {
    try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) { await reg.update(); toast('Checked. If there is an update, it will be used next time the app opens.'); } else toast('Offline mode is not installed yet.'); }
    catch { toast('Could not check — are you online?'); }
  },
};

const changes = {
  setName: (el) => { app.state.profile.name = el.value.trim().replace(/[<>]/g, '').slice(0, 20); save(); },
  setContest: (el) => { app.state.profile.contestDate = /^\d{4}-\d{2}-\d{2}$/.test(el.value) ? el.value : ''; save(); },
  setRead: (el) => { app.state.profile.readAloud = el.checked; save(); },
  setSound: (el) => { app.state.profile.sound = el.checked; sounds.enabled = el.checked; save(); },
  importData: (el) => { if (el.files && el.files[0]) importData(el.files[0]); el.value = ''; },
};

document.addEventListener('click', (ev) => {
  sounds.unlock();
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) { ev.preventDefault(); fn(el.dataset.arg, ev); }
});
document.addEventListener('change', (ev) => {
  const fn = changes[ev.target.dataset?.change];
  if (fn) fn(ev.target);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && $('#gateAnswer') && document.activeElement === $('#gateAnswer')) actions.gateCheck();
});
// When the iPad wakes up or the app comes back, refresh the timer / day.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const s = app.state.session;
    if (s && isMock(s) && timeLeft(s) <= 0) finishMock(true); else render();
  } else {
    save();
  }
});

// ---------- offline support ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    app.offline = !!navigator.serviceWorker.controller || !!reg.active;
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'activated' && navigator.serviceWorker.controller) toast('✨ App updated. Close and reopen to see the new version.'); });
    });
  }).catch(() => { app.offline = false; });
}

render();
