// Read-aloud using the iPad's built-in voices (works offline). Must start from a tap on iOS.
let voice = null;

function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  const prefer = ['Samantha', 'Karen', 'Moira', 'Daniel', 'Tessa'];
  return prefer.map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) || voices.find((v) => /en-US/i.test(v.lang)) || voices[0] || null;
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function speak(text) {
  if (!canSpeak() || !text) return;
  speechSynthesis.cancel();
  if (!voice) voice = pickVoice();
  const u = new SpeechSynthesisUtterance(text.replace(/☐/g, 'box').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/¢/g, ' cents').replace(/__/g, 'blank'));
  if (voice) u.voice = voice;
  u.lang = voice?.lang || 'en-US';
  u.rate = 0.88;
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) speechSynthesis.cancel();
}

if (canSpeak()) speechSynthesis.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });
