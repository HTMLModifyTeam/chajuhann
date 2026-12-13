import { h, esc } from "../core/dom.js";
import { minSec } from "../core/format.js";

export class RecordingPlayer {
  #audio;
  #file;
  #total;
  #timers = [];
  #stopHum = null;
  #interval = null;
  #playing = false;
  #lines;
  #bar;
  #current;
  #button;

  constructor(audio, name, file) {
    this.#audio = audio;
    this.#file = file;
    const [minutes, seconds] = (file.length || "1:00").split(":").map(Number);
    this.#total = (minutes * 60 + seconds) * 1000;
    this.element = h(`<section class="scr"><div class="tbar" style="font-size:14px">${esc(name)}</div>
      <div class="rp"><div class="rp-art">♪</div><div class="rp-bar"><i data-bar></i></div><div class="rp-t"><span data-cur>0:00</span><span>${esc(file.length || "")}</span></div>
      <button class="rp-play" data-play>▶</button><div class="rp-lines scroll" data-lines></div></div></section>`);
    this.#lines = this.element.querySelector("[data-lines]");
    this.#bar = this.element.querySelector("[data-bar]");
    this.#current = this.element.querySelector("[data-cur]");
    this.#button = this.element.querySelector("[data-play]");
    this.#button.onclick = () => this.#playing ? this.#stop() : this.#play();
    this.element._onClose = () => this.#stop();
  }

  #stop() {
    this.#timers.forEach(clearTimeout);
    this.#timers = [];
    clearInterval(this.#interval);
    this.#stopHum?.();
    this.#stopHum = null;
    this.#playing = false;
    this.#button.textContent = "▶";
  }

  #play() {
    this.#playing = true;
    this.#button.textContent = "■";
    this.#lines.innerHTML = "";
    const startedAt = Date.now();
    this.#stopHum = this.#audio.lineHum();
    this.#interval = setInterval(() => {
      const elapsed = Math.min(this.#total, Date.now() - startedAt);
      this.#current.textContent = minSec(Math.floor(elapsed / 1000));
      this.#bar.style.width = `${elapsed / this.#total * 100}%`;
      if (elapsed >= this.#total) this.#stop();
    }, 250);
    const step = this.#total / (this.#file.lines.length + 1);
    this.#timers = this.#file.lines.map((line, i) => setTimeout(() => this.#append(line), step * (i + 0.6)));
  }

  #append({ who, text }) {
    const speaker = who ? `<b class="w${who.length}">${esc(who)}</b>` : "";
    this.#lines.insertAdjacentHTML("beforeend", `<p class="${who ? "" : "rp-sys"}">${speaker}${esc(text)}</p>`);
    this.#lines.scrollTop = this.#lines.scrollHeight;
  }
}
