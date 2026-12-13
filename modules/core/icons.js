const WHITE = "#fff";
const GRID = [0, 1, 2];

export const GLYPHS = {
  phone: `<path d="M10 5.5c1-.6 2.2-.4 2.8.6l2.1 3.3c.6 1 .4 2.1-.5 2.8l-1.6 1.2c1.1 2.7 3.2 5 5.9 6.4l1.2-1.5c.7-.9 2-1 2.9-.4l3.2 2.2c1 .6 1.1 2 .5 2.9l-1.1 1.5c-1.1 1.5-3.1 2-4.8 1.3-6.1-2.4-10.7-7.1-12.9-13.2-.6-1.7-.1-3.7 1.3-4.8z" fill="${WHITE}"/>`,
  contacts: `<rect x="6" y="4" width="22" height="26" rx="2" fill="${WHITE}" opacity=".95"/><circle cx="17" cy="13" r="4.2" fill="#d1561b"/><path d="M9.5 25c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2z" fill="#d1561b"/>`,
  message: `<rect x="4" y="8" width="26" height="18" rx="2" fill="${WHITE}"/><path d="M4.8 9l12.2 9.5L29.2 9" fill="none" stroke="#c98a12" stroke-width="2"/>`,
  apps: GRID.flatMap(row => GRID.map(col => `<rect x="${6 + col * 8}" y="${6 + row * 8}" width="6" height="6" rx="1.2" fill="${WHITE}"/>`)).join(""),
  internet: `<circle cx="17" cy="17" r="11" fill="none" stroke="${WHITE}" stroke-width="2"/><ellipse cx="17" cy="17" rx="5" ry="11" fill="none" stroke="${WHITE}" stroke-width="1.6"/><path d="M6 17h22M8 11h18M8 23h18" stroke="${WHITE}" stroke-width="1.4"/>`,
  gallery: `<rect x="5" y="7" width="24" height="20" rx="1.5" fill="${WHITE}"/><rect x="7.5" y="9.5" width="19" height="13" fill="#5ab0f0"/><path d="M7.5 22.5l6-7 4 4.5 3-3 6 5.5z" fill="#3c8f1e"/><circle cx="22" cy="13" r="1.8" fill="#ffe36b"/>`,
  clock: `<circle cx="17" cy="17" r="12" fill="#fff" stroke="#555" stroke-width="1.5"/><path d="M17 9v8l5 3" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>`,
  memo: `<rect x="7" y="5" width="20" height="24" rx="1.5" fill="#fffbe0"/><path d="M10 11h14M10 15h14M10 19h14M10 23h9" stroke="#b08a10" stroke-width="1.5"/>`,
  music: `<path d="M13 23.5V9l12-3v14.5" fill="none" stroke="${WHITE}" stroke-width="2.2"/><ellipse cx="10.5" cy="23.5" rx="3.6" ry="2.8" fill="${WHITE}"/><ellipse cx="22.5" cy="20.5" rx="3.6" ry="2.8" fill="${WHITE}"/>`,
};

export const APPS = {
  phone: { label: "전화", a: "#7ddc5a", b: "#2a8a18" },
  contacts: { label: "연락처", a: "#f9ad5c", b: "#d1561b" },
  message: { label: "메시지", a: "#fde27a", b: "#e2a21b" },
  apps: { label: "애플리케이션", a: "#62b8f5", b: "#1d5fc0" },
  internet: { label: "인터넷", a: "#5cbcff", b: "#0b4fae" },
  gallery: { label: "갤러리", a: "#ffd46a", b: "#de830c" },
  calendar: { label: "캘린더", a: "#fafafa", b: "#cfd6cc" },
  clock: { label: "시계", a: "#e9ecef", b: "#9aa1a8" },
  memo: { label: "메모", a: "#fff27c", b: "#d9b425" },
  music: { label: "음악", a: "#d991f2", b: "#7f27ad" },
  scary: { label: "데이토", a: "#000000", b: "#000000" },
};

export const AVATAR = `<svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="8" fill="#c9ced6"/><path d="M4 41c1-9 8-14 16-14s15 5 16 14z" fill="#c9ced6"/></svg>`;

const KEYPAD_STEPS = [5, 12, 19];

export const ICONS = {
  in: `<svg class="call-ic" viewBox="0 0 20 20"><path d="M15 5L6 14M6 8v6h6" fill="none" stroke="#5fd34a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  out: `<svg class="call-ic" viewBox="0 0 20 20"><path d="M5 15l9-9M8 6h6v6" fill="none" stroke="#f5a623" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  missed: `<svg class="call-ic" viewBox="0 0 20 20"><path d="M3 7l6 6 8-8" fill="none" stroke="#ff4b3e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  handset: `<svg viewBox="0 0 34 34">${GLYPHS.phone}</svg>`,
  back: `<svg viewBox="0 0 24 24"><path d="M20 7H9l-5 5 5 5h11z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 10l4 4M15 10l-4 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  sms: `<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="1.5" fill="#fff"/><path d="M3.5 7l8.5 6.5L20.5 7" fill="none" stroke="#c98a12" stroke-width="1.6"/></svg>`,
  keypad: `<svg viewBox="0 0 24 24" fill="currentColor">${KEYPAD_STEPS.flatMap(y => KEYPAD_STEPS.map(x => `<circle cx="${x}" cy="${y}" r="2.1"/>`)).join("")}</svg>`,
  log: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>`,
  person: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c.6-4.5 3.8-7 8-7s7.4 2.5 8 7z"/></svg>`,
  alarm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4h3M4 6l3-2.5M20 6l-3-2.5" stroke-linecap="round"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>`,
  watch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="13" r="8"/><path d="M12 13V8M10 2h4" stroke-linecap="round"/></svg>`,
  timer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/></svg>`,
};
