import { h, esc, paint } from "../core/dom.js";
import { ICONS } from "../core/icons.js";
import { pad2 } from "../core/format.js";
import { KEYS } from "../apps/phone-app.js";

const shellHTML = (name, subtitle, incoming) => `<section class="scr callscr tw${incoming ? " incall" : ""}">
  <div class="tw-head"><div class="tw-name">${esc(name)}</div><div class="tw-sub">${esc(subtitle || "")}</div></div>
  <div class="cs-line" data-line></div>
  <div class="tw-bar"><button class="tw-hold" data-hold><i></i><span>일시중단</span></button><span class="cs-state" data-state>${incoming ? "수신 전화" : "발신 중…"}</span></div>
  <div class="tw-grid" data-grid${incoming ? " hidden" : ""}>
    <button data-tk="pad"><i class="tw-padic">${[1, 2, 3, 4].map(n => `<b>${n}</b>`).join("")}</i>다이얼</button>
    <button class="tw-end" data-end>${ICONS.handset}통화 종료</button>
  </div>
  ${incoming ? `<div class="ic-btns" data-btns><button class="ic-ok" data-ok>${ICONS.handset}통화</button><button class="ic-no" data-no>${ICONS.handset}거절</button></div>` : ""}
  <div class="tw-pad" data-pad hidden><div class="tw-digits" data-digits></div>
  <div class="tw-keys">${KEYS.map(key => `<button data-dk="${key}">${key}</button>`).join("")}</div>
  <button class="tw-hide" data-hide>숨기기</button></div>
</section>`;

export class CallScreen {
  onKey = null;
  stops = [];
  #timers = [];
  #durationTimer = null;
  #startedAt = null;

  constructor(os, { name, subtitle, incoming = false }) {
    this.os = os;
    this.element = h(shellHTML(name, subtitle, incoming));
    this.state = this.find("[data-state]");
    this.line = this.find("[data-line]");
    this.#bindControls();
  }

  find(selector) {
    return this.element.querySelector(selector);
  }

  get answered() {
    return this.#startedAt !== null;
  }

  get seconds() {
    return this.answered ? Math.floor((Date.now() - this.#startedAt) / 1000) : 0;
  }

  later(action, delay) {
    this.#timers.push(setTimeout(action, delay));
  }

  startDuration() {
    this.#startedAt = Date.now();
    const draw = () => {
      const seconds = this.seconds;
      this.state.textContent = `통화 중  ${pad2(Math.floor(seconds / 60))}:${pad2(seconds % 60)}`;
    };
    draw();
    this.#durationTimer = setInterval(draw, 1000);
  }

  clearTimers() {
    this.#timers.forEach(clearTimeout);
    clearInterval(this.#durationTimer);
  }

  stopSounds() {
    this.stops.forEach(stop => stop());
  }

  setSpeaker(isMe) {
    this.line.classList.toggle("me", isMe);
  }

  #bindControls() {
    const pad = this.find("[data-pad]");
    const digits = this.find("[data-digits]");

    this.element.querySelectorAll("[data-tk]").forEach(button => button.onclick = () => {
      if (button.dataset.tk === "pad") pad.hidden = false;
      else button.classList.toggle("on");
    });
    this.find("[data-hold]").onclick = ({ currentTarget }) => {
      const held = currentTarget.classList.toggle("on");
      currentTarget.querySelector("span").textContent = held ? "통화 재개" : "일시중단";
    };
    this.find("[data-hide]").onclick = () => {
      pad.hidden = true;
    };
    this.element.querySelectorAll("[data-dk]").forEach(button => button.onclick = () => {
      const key = button.dataset.dk;
      this.os.audio.dtmf(key);
      digits.textContent = (digits.textContent + key).slice(-14);
      this.onKey?.(key);
    });
  }

  say(text, color) {
    this.line.textContent = text;
    paint(this.line, color);
    this.line.classList.add("show");
  }
}
