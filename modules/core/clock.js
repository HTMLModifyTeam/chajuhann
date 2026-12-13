import { pad2, parseDate } from "./format.js";

export const WEEKDAYS = "먼좆욀홀곳홁뿱";

export class Clock {
  #baseMs;
  #startedAt = null;

  constructor({ time, today }) {
    const [hours, minutes, seconds] = (time || "12:00:00").split(":").map(Number);
    this.#baseMs = (hours * 3600 + minutes * 60 + (seconds || 0)) * 1000;
    this.today = today ? parseDate(today) : new Date();
  }

  start() {
    this.#startedAt ??= Date.now();
  }

  now() {
    const elapsed = this.#startedAt ? Date.now() - this.#startedAt : 0;
    const seconds = Math.floor((this.#baseMs + elapsed) / 1000) % 86400;
    return { h: Math.floor(seconds / 3600), m: Math.floor(seconds / 60) % 60 };
  }

  static ampm({ h }) {
    return h < 12 ? "오전" : "오후";
  }

  static hourMinute({ h, m }) {
    return `${h % 12 || 12}:${pad2(m)}`;
  }

  timeLabel() {
    const time = this.now();
    return `${Clock.ampm(time)} ${Clock.hourMinute(time)}`;
  }

  dateLabel(date = this.today) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일`;
  }

  fullDateLabel() {
    return `${this.today.getFullYear()}년 ${this.dateLabel()}`;
  }
}
