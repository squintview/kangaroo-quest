// Renders one question card. Used for practice, the mock contest, and reviewing answers afterwards.
import { esc } from '../core/util.js';
import { topicById, STRATEGIES } from '../content/index.js';

export const LETTERS = 'ABCDE';

function layoutFor(q) {
  if (q.choices.some((c) => c.svg)) return 'row';
  return q.choices.every((c) => (c.text || '').length <= 9) ? 'row' : 'list';
}

export function strategyChip(q) {
  const s = STRATEGIES[q.strategy] || STRATEGIES.think;
  return `<span class="strategy">${s.icon} Strategy: ${esc(s.name)}</span>`;
}

/**
 * mode: 'practice' | 'mock' | 'explain'
 * a: the answer record for this question ({choice, wrong, tries, ok, done, hints, flagged})
 */
export function questionCard(q, a, mode) {
  const t = topicById(q.topic);
  const layout = layoutFor(q);
  const showResult = mode === 'explain' || (mode === 'practice' && a.done);
  const choices = q.choices.map((c, i) => {
    const cls = ['choice'];
    let disabled = false;
    if (mode === 'mock' && a.choice === i) cls.push('selected');
    if (mode === 'practice' && a.wrong.includes(i)) { cls.push('wrong'); disabled = true; }
    if (showResult) {
      disabled = true;
      if (i === q.answer) cls.push('correct');
      else if (mode === 'explain' && a.choice === i) cls.push('wrong');
      else cls.push('dim');
    }
    const body = c.svg ? c.svg : esc(c.text);
    const aria = `${LETTERS[i]}: ${c.speech || c.text || 'picture'}`;
    return `<button class="${cls.join(' ')}" data-act="choose" data-arg="${i}" ${disabled ? 'disabled' : ''} aria-label="${esc(aria)}"><span class="letter">${LETTERS[i]}</span>${body}</button>`;
  }).join('');

  return `<article class="card question">
    <div class="q-head">
      <span class="chip" style="background:${t.color}">${t.icon} ${esc(t.name)}</span>
      <span class="pts pts-${q.points}">${q.points} points</span>
      <span class="grow"></span>
      <button class="btn soft small" data-act="speak" aria-label="Read the question aloud">🔊 Read to me</button>
    </div>
    <div class="prompt">${esc(q.prompt)}</div>
    ${q.figure ? `<div class="figure">${q.figure}</div>` : ''}
    <div class="choices ${layout}">${choices}</div>
    ${mode === 'practice' ? practiceFeedback(q, a) : ''}
    ${mode === 'explain' ? explainBlock(q, a) : ''}
  </article>`;
}

function hintsShown(q, a) {
  return q.hints.slice(0, a.hints).map((h, i) => `<div class="feedback hint"><b>💡 Hint ${i + 1}</b> ${esc(h)}</div>`).join('');
}

function practiceFeedback(q, a) {
  if (a.done && a.ok) {
    return `<div class="feedback good celebrate"><b class="title">${a.tries === 1 ? '🎉 Correct! +2 ⭐' : '👍 You got it on the second try! +1 ⭐'}</b>${esc(q.why)}<br>${strategyChip(q)}</div>
      <div class="next-row"><button class="btn big good" data-act="next">Next ➜</button></div>`;
  }
  if (a.done) {
    return `<div class="feedback bad"><b class="title">The answer is ${LETTERS[q.answer]}.</b>${esc(q.why)}<br>${strategyChip(q)}<p class="small muted" style="margin-top:8px">This one will come back in “Fix my mistakes” so you can try it again.</p></div>
      <div class="next-row"><button class="btn big" data-act="next">Next ➜</button></div>`;
  }
  const retry = a.tries === 1 ? `<div class="feedback hint"><b class="title">Not quite — try again! 💪</b>Here is a hint to help.</div>` : '';
  const more = a.hints < q.hints.length ? `<button class="btn ghost small" data-act="hint">💡 ${a.hints ? 'Another hint' : 'Hint'}</button>` : '';
  return `${retry}${hintsShown(q, a)}<div class="tools">${more}</div>`;
}

function explainBlock(q, a) {
  const yours = a.choice === null || a.choice === undefined ? 'You did not answer this one.' : a.choice === q.answer ? `You chose ${LETTERS[a.choice]} — correct!` : `You chose ${LETTERS[a.choice]}. The answer is ${LETTERS[q.answer]}.`;
  return `<div class="feedback ${a.choice === q.answer ? 'good' : 'bad'}"><b class="title">${yours}</b>${esc(q.why)}<br>${strategyChip(q)}</div>
    <div class="feedback hint"><b>💡 Hints:</b> ${q.hints.map(esc).join(' ')}</div>`;
}

export function speechFor(q) {
  const parts = [q.speech];
  if (q.choices.every((c) => c.text)) parts.push(q.choices.map((c, i) => `${LETTERS[i]}: ${c.speech}.`).join(' '));
  return parts.join(' ');
}
