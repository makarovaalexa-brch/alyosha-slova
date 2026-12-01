// Prize songs per chapter, under 5 minutes, checked 30 Nov 2026 that each plays
// inside other sites (embedding allowed). Not watched — check them; edit on the parent page.
// One list per chapter (theme). Bath list checked 1 Dec 2026 the same way (all 1–4 min, embedding allowed, family-safe).
const DEFAULT_VIDEOS = {
  xmas: [
    { id:'C0TX_AqOOP4', title:'Маша и Медведь — Раз, два, три! Ёлочка, гори!' },
    { id:'ZE_pBGJpm8w', title:'В лесу родилась ёлочка (Телебом)' },
    { id:'9nXgndKva6w', title:'Фиксики — Под Новый год' },
    { id:'StkzkSxUJbI', title:'Маленькой ёлочке холодно зимой' },
    { id:'52cCLLQfotU', title:'Кабы не было зимы (Новое Простоквашино)' },
    { id:'J9ezlKu8qpI', title:'В лесу родилась ёлочка (Котёнок Котэ)' },
    { id:'wX0S4XjdIyA', title:'Смешарики — Куда уходит старый год?' },
    { id:'gv07kpzaTSM', title:'Синий трактор — Новый год' },
    { id:'bGOOj_SeYB8', title:'Кукутики — Новый год' },
    { id:'F_kpicExVC4', title:'Кабы не было зимы (Зима в Простоквашино)' },
    { id:'sHchOrSmouw', title:'Кукутики — Ёлочка' },
    { id:'81RzTBjjO0Y', title:'Кукутики — Тук-тук, Новый год' },
    { id:'HBXoUQMAuBQ', title:'Маленькой ёлочке (мульт)' },
    { id:'WPokMqkwub4', title:'В лесу родилась ёлочка (мультфильм 1972)' },
  ],
  bath: [
    { id:'VyGXoNUSoXA', title:'Котёнок Котэ — Купаемся' },
    { id:'muO91-jMkqI', title:'Котёнок Котэ — Зубки чисти' },
    { id:'1K6ict5nQ-k', title:'Фиксипелки — Пылесос' },
    { id:'dJnZD0uj7S4', title:'Бурёнка Даша — Чистим зубы' },
    { id:'PTMpcok9rjE', title:'Мойдодыр (1954) — ария Мойдодыра' },
    { id:'qWRFX53qk6c', title:'Федорино горе (1974) — песня посуды и Федоры' },
    { id:'6uPvscbckuQ', title:'Маша и Медведь — О чистоте' },
    { id:'0nQXGuRn9FM', title:'Кукутики — Умывайся' },
    { id:'s5ghOV42BRA', title:'Бурёнка Даша — Борька-чистюля' },
    { id:'0dBJ6XEf1zA', title:'Синий трактор — Горшок' },
    { id:'KqCFHPB9T4E', title:'Цветняшки — Чистим зубы' },
    { id:'3LYe0mdzeA4', title:'Кукутики — Мыльные пузыри' },
    { id:'hgFuOrYHNs4', title:'Добрая Пчела — Грязные ручки' },
    { id:'LttLFY1nP2c', title:'Музыкаша — Чистим зубки, моем ручки' },
    { id:'f18vyV3OihU', title:'Потешки — Купание (Наше всё)' },
  ],
};
// the current chapter's list; Mum's edits on the parent page are kept per chapter
const videoList = d => { const ch = d.settings.chapter, own = Array.isArray(d.videos) ? (ch === 'xmas' ? d.videos : null) : (d.videos || {})[ch];
  return own || DEFAULT_VIDEOS[ch] || []; };
function videoId(s) { const m = String(s).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : null); }
