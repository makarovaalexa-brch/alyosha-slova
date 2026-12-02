// Word progress (localStorage), following the Butterfly Maths scheme.
//
// Each word climbs stages:
//   0 not met · 1 знакомство (shown once) · 2 найди картинку · 3 найди слово · 4 читаю сам
//   5 собери слово (skipped for 1-syllable words) · 6 learned = a collected card ⭐
// - Up one stage (Mum's rule, 2 Dec 2026): right first time on the first go at a stage = passed.
//   After a mistake at that stage he needs inARow (default 2) right in a row. «Собери слово»: once is enough.
// - Down one stage: 2 wrong first tries in a row at that stage (never below stage 2).
// - At most maxLearning words (default 6) on stages 1–5 at once; a new word comes in as soon as one is learned.
//   No other limit on new words per session.
// - Learned cards are never taken away. They come back for review after 1, 3, 7, 14, 30 days, then
//   every 30; a miss sends the word back to «читаю сам» practice behind the scenes (card stays).
// - Chapters (themes): new words and learning slots only from the current chapter.
//   Learned words from ALL chapters keep their reviews, plus up to oldPerSession extra
//   questions on earlier-chapter words each session (learned or half-learned), so earlier themes are never dropped.

const KEY = 'alyosha.words.v3';   // v2 = Mum's testing, wiped 30 Nov 2026
const REVIEW = [1, 3, 7, 14, 30];
const STAGE_STEP = { 1:'meet', 2:'find', 3:'word', 4:'read', 5:'build' };
const STAGE_NAME = { 0:'не начато', 1:'знакомство', 2:'найди картинку', 3:'найди слово', 4:'читаю сам', 5:'собери слово', 6:'выучено ⭐' };
const DEFAULT_SETTINGS = { rules: 2, inARow: 2, maxLearning: 6, sessionLength: 20, maxWrong: 7, newPerSession: 99, chapter: CHAPTERS[0].id, oldPerSession: 2, voiceRate: 0.95, voiceName: '' };

function today() { return (window.FAKE_DAY || new Date()).toLocaleDateString('en-CA'); }   // YYYY-MM-DD local
const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('en-CA'); };

function blank() { return { words: {}, stars: 0, sessions: [], videos: null, prizes: [], settings: { ...DEFAULT_SETTINGS } }; }
function loadAll() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) {
  // settings saved before the 2 Dec rule change get the new pace numbers
  if (!d.settings || d.settings.rules !== 2) d.settings = { ...(d.settings || {}), rules: 2, inARow: 2, maxLearning: 6, sessionLength: 20, newPerSession: 99 };
  d.settings = { ...DEFAULT_SETTINGS, ...d.settings }; return d; } } catch {} return blank(); }
function applyVoice(d) { window.VOICE_RATE = d.settings.voiceRate; window.VOICE_NAME = d.settings.voiceName; }
function saveAll(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
function wp(d, id) { return d.words[id] || (d.words[id] = { stage: 0, run: 0, wrong: 0, learned: false, review: 0, due: null, seen: null, learnedOn: null }); }
const byOrder = () => [...W].sort((a, b) => GROUP_ORDER.indexOf(a.g) - GROUP_ORDER.indexOf(b.g));

// What to ask for a word right now
function stepFor(d, w) {
  const p = wp(d, w.id);
  if (p.stage <= 1) return 'meet';
  if (p.stage === 6) return pick(canBuild(w) ? ['find', 'word', 'read', 'build'] : ['find', 'word', 'read'], 1)[0];  // review
  return STAGE_STEP[p.stage];
}

// Record one answer. Returns what happened: 'up' | 'down' | 'learned' | null
function record(d, w, step, own) {
  const p = wp(d, w.id), t = today();
  // first go at a stage right = passed; after a mistake there, inARow in a row; building the word: once
  const need = (p.stage === 5 || !p.missed) ? 1 : d.settings.inARow;
  p.seen = t;
  if (step === 'meet') { p.stage = 2; p.run = 0; p.wrong = 0; return null; }
  if (p.stage === 6) {                                    // review of a learned word
    if (own) { p.review++; p.due = addDays(t, REVIEW[Math.min(p.review, REVIEW.length - 1)]); return null; }
    p.stage = 4; p.run = 0; p.wrong = 0; p.due = null; p.missed = true; return 'down';
  }
  if (own) {
    p.wrong = 0; p.run++;
    if (p.run >= need) {
      p.run = 0; p.stage++; p.missed = false;
      if (p.stage === 5 && !canBuild(w)) p.stage = 6;
      if (p.stage === 6) {
        const first = !p.learned;
        p.learned = true; p.learnedOn = p.learnedOn || t; p.review = 0; p.due = addDays(t, REVIEW[0]);
        return first ? 'learned' : 'up';
      }
      return 'up';
    }
    return null;
  }
  p.run = 0; p.wrong++; p.missed = true;
  if (p.wrong >= 2 && p.stage > 2) { p.stage--; p.wrong = 0; return 'down'; }
  return null;
}

// Choose the next word to ask, live (stages change during a session).
// state: { asked: Map id->count, last: id, fresh: n }
function nextWord(d, state) {
  const s = d.settings, t = today(), order = byOrder(), P = w => wp(d, w.id);
  const upTo = Math.max(0, CHAPTERS.findIndex(c => c.id === s.chapter));
  const cur = CHAPTERS[upTo], inCur = w => chapterOf(w) === cur;
  // only the current chapter's words take learning slots and bring new words,
  // so switching chapter starts the new theme straight away
  const learning = order.filter(w => inCur(w) && P(w).stage >= 1 && P(w).stage <= 5);
  if (learning.length < s.maxLearning && state.fresh < s.newPerSession) {     // room for a new word
    const w = order.find(w => P(w).stage === 0 && inCur(w));
    if (w) { state.fresh++; P(w).stage = 1; return w; }
  }
  const due = order.filter(w => P(w).stage === 6 && P(w).due && P(w).due <= t && !state.asked.get(w.id) && w.id !== state.last);
  if (due.length && Math.random() < 0.35) return due[0];
  // keep earlier chapters alive: a couple of their words each session (learned ones, or ones left half-learned)
  const old = order.filter(w => !inCur(w) && CHAPTERS.indexOf(chapterOf(w)) < upTo && P(w).stage >= 2 && !state.asked.get(w.id) && w.id !== state.last);
  if (old.length && (state.old || 0) < s.oldPerSession && Math.random() < 0.25) { state.old = (state.old || 0) + 1; return pick(old, 1)[0]; }
  const pool = learning.filter(w => w.id !== state.last);
  if (!pool.length) return due[0] || learning[0] || null;
  // random, lower stages a little more often
  const weighted = pool.flatMap(w => Array(Math.max(1, 6 - P(w).stage)).fill(w));
  return weighted[Math.floor(Math.random() * weighted.length)];
}
