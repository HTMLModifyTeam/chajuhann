import { h, esc } from "../core/dom.js";
import { WEEKDAYS } from "../core/clock.js";
import { dateKey, parseDate } from "../core/format.js";

const weekendClass = day => day === 0 ? "sun" : day === 6 ? "sat" : "";

export class CalendarScreen {
  #os;
  #month;
  #selected;
  #title;
  #grid;
  #day;

  constructor(os) {
    this.#os = os;
    const { today } = os.clock;
    this.#month = new Date(today.getFullYear(), today.getMonth(), 1);
    this.#selected = new Date(today);
    this.element = h(`<section class="scr"><div class="cal-head"><button data-prev>◀</button><span data-title></span><button data-next>▶</button></div>
      <div class="cal-grid" data-grid></div><div class="scroll list" data-day></div></section>`);
    this.#title = this.element.querySelector("[data-title]");
    this.#grid = this.element.querySelector("[data-grid]");
    this.#day = this.element.querySelector("[data-day]");
    this.#bind();
    this.#render();
  }

  #bind() {
    this.element.querySelector("[data-prev]").onclick = () => this.#shiftMonth(-1);
    this.element.querySelector("[data-next]").onclick = () => this.#shiftMonth(1);
    this.#grid.onclick = event => {
      const cell = event.target.closest("[data-d]");
      if (!cell) return;
      this.#selected = parseDate(cell.dataset.d);
      this.#render();
    };
  }

  #shiftMonth(step) {
    this.#month = new Date(this.#month.getFullYear(), this.#month.getMonth() + step, 1);
    this.#render();
  }

  #eventsOn(date) {
    const day = dateKey(date);
    return (this.#os.data.events || []).filter(event => event.date === day);
  }

  #render() {
    this.#title.textContent = `${this.#month.getFullYear()}년 ${this.#month.getMonth() + 1}월`;
    this.#grid.innerHTML = this.#gridHTML();
    this.#day.innerHTML = this.#dayHTML();
  }

  #gridHTML() {
    const year = this.#month.getFullYear();
    const month = this.#month.getMonth();
    const offset = this.#month.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cellCount = offset + daysInMonth <= 35 ? 35 : 42;
    const header = [...WEEKDAYS].map((name, i) => `<span class="wd ${weekendClass(i)}">${name}</span>`).join("");
    const cells = Array.from({ length: cellCount }, (_, i) => this.#cellHTML(new Date(year, month, i - offset + 1)));
    return header + cells.join("");
  }

  #cellHTML(date) {
    const day = dateKey(date);
    const classes = [
      date.getMonth() !== this.#month.getMonth() && "out",
      weekendClass(date.getDay()),
      day === dateKey(this.#os.clock.today) && "today",
      this.#eventsOn(date).length && "ev",
      day === dateKey(this.#selected) && "sel",
    ].filter(Boolean).join(" ");
    return `<span data-d="${day}" class="${classes}">${date.getDate()}</span>`;
  }

  #dayHTML() {
    const date = this.#selected;
    const rows = this.#eventsOn(date).map(({ title, time }) => `<div class="row"><span class="tx"><b>${esc(title)}</b><small>${esc(time || "종일")}</small></span></div>`).join("");
    const heading = `<div class="sec">${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일</div>`;
    return heading + (rows || `<div class="empty">일정이 없습니다.</div>`);
  }
}
