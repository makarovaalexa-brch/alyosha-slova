// Shared by words.html (demo) and play.html (daily session).
// ask(step, word, stage) shows one question and resolves with { firstTry } when he presses «Дальше».

// ----- audio: one voice at a time; clicks while talking are ignored -----
let finish, token = 0, busy = false;
function hush() { token++; busy = false; speechSynthesis.cancel(); if (finish) { const f = finish; finish = null; f(); } }
function speak(text, my) { return new Promise(res => { finish = res;
  if (my !== token) return res();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ru-RU'; u.rate = (window.VOICE_RATE || 0.95);
  const v = ruVoice(); if (v) u.voice = v;
  u.onend = u.onerror = () => { finish = null; res(); }; speechSynthesis.speak(u); }); }
async function say(...texts) { hush(); const my = token; busy = true;
  for (const t of texts) { await speak(t, my); if (my !== token) return false; } busy = false; return true; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') hush(); });
speechSynthesis.getVoices();
// Russian voices on this device. The one chosen on the parent page wins (window.VOICE_NAME);
// otherwise the natural-sounding online voices (Edge: «Natural»/«Online») come first.
const ruVoices = () => speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('ru'));
function ruVoice() {
  const vs = ruVoices();
  return vs.find(v => v.name === window.VOICE_NAME) || vs.find(v => /natural/i.test(v.name)) || vs.find(v => /online/i.test(v.name)) || vs[0];
}

// ----- helpers -----
const $ = s => document.querySelector(s);
const plain = s => s.replace(/-/g, '');
// what the voice reads: x.say (with a stress mark, e.g. 'мука́' = flour, not 'му́ка') when the plain spelling is misread
const spoken = x => x.say || plain(x.w);
const syls = w => w.split(/[- ]/);                       // 'Дед Мо-роз' -> ['Дед','Мо','роз']
const img = x => `words/${x.id}.jpg`;
const canBuild = x => syls(x.w).length > 1 && !x.w.includes(' ');
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const pick = (arr, n, not = []) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
// wrong options: from the same group (similar things), topped up from others
// Wrong options are always the same kind of word as the answer: nouns with nouns,
// 'he' verbs with 'he' verbs, 'she' verbs with 'she' verbs. Same group first (similar things).
const kind = x => x.sex ? 'verb-' + x.sex : x.adj ? 'adj' : 'noun';
const near = (t, n) => { const same = pick(W.filter(x => x.g === t.g && kind(x) === kind(t)), n, [t]); return same.concat(pick(W.filter(x => kind(x) === kind(t)), n - same.length, [t, ...same])); };
function sylHTML(w) { return w.split(' ').map(part => part.split('-').map(s => `<span class="syl">${s}</span>`).join('<span class="dash">-</span>')).join(' '); }
async function sweep(el) {   // light up the syllables left to right while the word is spoken
  if (!el) return;
  await null;   // let the say() that is called right after this start first, so we follow ITS voice
  const s = el.querySelectorAll('.syl'), my = token, clear = () => s.forEach(y => y.classList.remove('hi'));
  for (const x of s) { if (my !== token) return clear(); clear(); x.classList.add('hi'); await new Promise(r => setTimeout(r, 380)); }
  if (my !== token) return clear();
  s.forEach(y => y.classList.add('hi')); setTimeout(() => s.forEach(y => y.classList.remove('hi')), 900);
}
function celebrate(n = 9) {   // snowflakes and stars flutter up the screen
  const bits = document.body.classList.contains('bath') ? ['💧', '⭐', '🧼', '✨', '🛁', '💧', '⭐'] : ['❄️', '⭐', '❄️', '✨', '🎄', '❄️', '⭐'];
  for (let i = 0; i < n; i++) {
    const f = document.createElement('div'); f.className = 'flutter';
    f.innerHTML = `<span>${bits[Math.floor(Math.random() * bits.length)]}</span>`;
    f.style.left = (5 + Math.random() * 90) + 'vw';
    f.style.setProperty('--sway', (Math.random() * 120 - 60) + 'px');
    f.style.fontSize = (28 + Math.random() * 26) + 'px';
    f.style.animationDelay = (Math.random() * 0.5) + 's';
    document.body.appendChild(f); setTimeout(() => f.remove(), 4000);
  }
}
function wrong(el) { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 600); }

const STEPS = [
  { k:'meet',  name:'1 · Знакомство' },
  { k:'find',  name:'2 · Найди картинку' },
  { k:'word',  name:'3 · Найди слово' },
  { k:'read',  name:'4 · Читаю сам' },
  { k:'build', name:'5 · Собери слово' },
];

// ----- one question -----
function ask(step, t, st) {
  hush(); st.innerHTML = '';
  return new Promise(resolve => {
    let firstTry = true;
    const more = document.createElement('button'); more.className = 'next'; more.textContent = 'Дальше ➜';
    more.onclick = () => { hush(); resolve({ firstTry }); };
    const done = () => more.classList.add('on');
    const miss = () => { firstTry = false; };

    if (step === 'meet') {
      st.innerHTML = `<button class="pic"><img src="${img(t)}"></button><div class="big" id="wd">${sylHTML(t.w)}</div>`;
      const play = () => { sweep($('#wd')); say(spoken(t)); };
      st.querySelector('.pic').onclick = play; $('#wd').onclick = play;
      st.appendChild(more); done(); setTimeout(play, 300); return;
    }

    if (step === 'find') {
      const opts = shuffle([t, ...near(t, 2)]);
      st.innerHTML = `<div style="display:flex;align-items:center;gap:24px"><button class="speaker pulse">🔊</button><div class="big" id="wd" style="font-size:60px">${sylHTML(t.w)}</div></div><div class="row">${opts.map((o, i) => `<button class="pic" data-i="${i}"><img src="${img(o)}"></button>`).join('')}</div>`;
      const sp = st.querySelector('.speaker'); sp.onclick = () => { sp.classList.remove('pulse'); sweep($('#wd')); say(spoken(t)); };
      let solved = false;
      st.querySelectorAll('.row .pic').forEach(b => b.onclick = async () => {
        if (solved) return; const o = opts[+b.dataset.i];
        if (o === t) { solved = true; b.classList.add('ok'); st.querySelectorAll('.row .pic').forEach(x => x !== b && x.classList.add('fade')); done(); celebrate(); say('Да!', spoken(t)); }
        else { miss(); wrong(b); say(spoken(t)); }
      });
      st.appendChild(more); setTimeout(() => sp.click(), 400); return;
    }

    if (step === 'word') {
      const opts = shuffle([t.w, ...near(t, 2).map(x => x.w)]);
      st.innerHTML = `<button class="pic"><img src="${img(t)}"></button><div class="row">${opts.map((o, i) => `<button class="word" data-i="${i}">${sylHTML(o)}</button>`).join('')}</div>`;
      const pic = st.querySelector('.pic'); pic.onclick = () => say(spoken(t));
      let solved = false;
      st.querySelectorAll('.word').forEach(b => b.onclick = async () => {
        if (solved) return; const o = opts[+b.dataset.i];
        if (o === t.w) { solved = true; b.classList.add('ok'); st.querySelectorAll('.word').forEach(x => x !== b && x.classList.add('fade')); sweep(b); done(); celebrate(); say('Да!', spoken(t)); }
        else { miss(); wrong(b); say(spoken(t)); }
      });
      st.appendChild(more); setTimeout(() => pic.click(), 400); return;
    }

    if (step === 'read') {
      const opts = shuffle([t, ...near(t, 2)]);
      st.innerHTML = `<div class="word" style="font-size:72px" id="wd">${sylHTML(t.w)}</div><div class="row">${opts.map((o, i) => `<button class="pic" data-i="${i}"><img src="${img(o)}"></button>`).join('')}</div>`;
      let solved = false;
      st.querySelectorAll('.row .pic').forEach(b => b.onclick = async () => {
        if (solved) return; const o = opts[+b.dataset.i];
        if (o === t) { solved = true; b.classList.add('ok'); st.querySelectorAll('.row .pic').forEach(x => x !== b && x.classList.add('fade')); sweep($('#wd')); done(); celebrate(); say('Да!', spoken(t)); }
        else { miss(); wrong(b); }   // no sound: he has to read it
      });
      st.appendChild(more); return;
    }

    if (step === 'build') {
      const syl = syls(t.w);
      const herrings = W.filter(x => x !== t && kind(x) === kind(t)).flatMap(x => syls(x.w)).filter(s => !syl.includes(s));
      const tiles = shuffle([...syl, pick(herrings, 1)[0]]).map((s, i) => ({ s, i }));
      const slots = syl.map(() => null);
      st.innerHTML = `<button class="pic" style="width:min(260px,30vh);height:min(260px,30vh)"><img src="${img(t)}"></button>
        <div class="row" id="slots"></div><button class="check" id="chk">➜</button><div class="row" id="pool"></div>`;
      const pic = st.querySelector('.pic'); pic.onclick = () => say(spoken(t));
      // Tap only, no dragging: tap a syllable below -> it hops into the first empty box and is read out;
      // tap a syllable in a box -> it hops back down and is read out.
      // When all boxes are full the app reads out what he built; only THEN the ➜ button appears (no rushing through),
      // and only ➜ checks it: he can still fix it first. Colours only after ➜.
      let solved = false;
      const go = st.querySelector('#chk');
      const full = () => !slots.includes(null);
      const place = ti => {
        if (solved) return;
        const k = slots.indexOf(null); if (k < 0) return;
        slots[k] = ti; draw();
        if (!full()) return say(tiles[ti].s);
        say((b => b === plain(t.w) ? spoken(t) : b)(slots.map(x => tiles[x].s).join(''))).then(ok => { if (ok && full() && !solved) go.classList.add('on'); });
      };
      const back = k => { if (solved) return; const ti = slots[k]; slots[k] = null; draw(); say(tiles[ti].s); };
      const bad = k => slots[k] != null && tiles[slots[k]].s !== syl[k];
      const clearNow = () => { slots.forEach((ti, k) => { if (bad(k)) slots[k] = null; }); draw(); };   // wrong ones go back, right ones stay
      function draw() {
        go.classList.remove('on');
        $('#slots').innerHTML = slots.map((ti, k) => ti == null
          ? `<div class="slot" data-k="${k}"></div>`
          : `<div class="slot full" data-k="${k}"><span class="tile" data-t="${ti}">${tiles[ti].s}</span></div>`).join('<span class="dash big">-</span>');
        $('#pool').innerHTML = tiles.filter(x => !slots.includes(x.i)).map(x => `<span class="tile" data-t="${x.i}">${x.s}</span>`).join('');
        st.querySelectorAll('.tile').forEach(el => el.onclick = () => {
          const ti = +el.dataset.t, k = slots.indexOf(ti); k >= 0 ? back(k) : place(ti); });
        st.querySelectorAll('.slot.full').forEach(el => el.onclick = e => {   // the whole box is a big tap target
          if (e.target === el) back(+el.dataset.k); });
      }
      go.onclick = () => {
        if (solved || !full()) return;
        go.classList.remove('on');
        if (slots.every((ti, k) => tiles[ti].s === syl[k])) {
          solved = true; st.querySelectorAll('.slot').forEach(s => s.classList.add('ok'));
          done(); celebrate(); say('Да!', spoken(t));
        } else {   // red = wrong, green = right; then only the wrong syllables go back
          miss();
          st.querySelectorAll('.slot').forEach(s => s.classList.add(bad(+s.dataset.k) ? 'no' : 'ok'));
          say('Нет, неправильно.').then(ok => { if (ok) clearNow(); });
        }
      };
      draw(); st.appendChild(more); setTimeout(() => pic.click(), 400); return;
    }
  });
}
