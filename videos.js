// Prize songs: Christmas / New Year, under 5 minutes, checked 30 Nov 2026 that each plays
// inside other sites (embedding allowed). Not watched — check them; edit on the parent page.
const DEFAULT_VIDEOS = [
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
];
const videoList = d => d.videos || DEFAULT_VIDEOS;
function videoId(s) { const m = String(s).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : null); }
