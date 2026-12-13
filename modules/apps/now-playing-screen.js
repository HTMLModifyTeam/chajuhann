import { h, esc } from "../core/dom.js";
import { minSec } from "../core/format.js";
import { GLYPHS } from "../core/icons.js";
import { Captions } from "./captions.js";
import { AudioPlayback, SimulatedPlayback } from "./playback.js";

const PAUSE_ICON = `<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>`;
const PLAY_ICON = `<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>`;
const RESTART_AFTER_SECONDS = 3;

const timeText = seconds => Number.isFinite(seconds) && seconds >= 0 ? minSec(Math.floor(seconds)) : "0:00";

export class NowPlayingScreen {
  #os;
  #playback;
  #captions;
  #fill;
  #toggle;
  #current;
  #duration;

  constructor(os, app, index) {
    this.#os = os;
    const song = os.data.music[index];
    this.element = h(`<section class="scr"><div class="tbar">재생 중</div>
      <div class="mus-art${song.sound ? " rec" : ""}"><svg viewBox="0 0 34 34">${GLYPHS.music}</svg></div>
      <div class="mus-t"><b>${esc(song.title)}</b><small>${esc(song.artist || "")}</small></div>
      <div class="mus-bar"><i></i></div>
      <div class="mus-tm"><span data-cur>0:00</span><span data-dur>${song.sound ? "--:--" : ""}</span></div>
      <div class="mus-ctl"><button data-pv><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zM20 6v12L9 12z"/></svg></button><button data-pp></button><button data-nx><svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM4 6v12l11-6z"/></svg></button></div>
      ${song.lines ? `<div class="mus-cap" data-cap></div>` : ""}</section>`);

    const find = selector => this.element.querySelector(selector);
    this.#fill = find(".mus-bar i");
    this.#toggle = find("[data-pp]");
    this.#current = find("[data-cur]");
    this.#duration = find("[data-dur]");
    this.#captions = new Captions(find("[data-cap]"), song.lines);
    this.#playback = song.sound ? new AudioPlayback(song.sound, this) : new SimulatedPlayback(this);

    this.#toggle.onclick = () => this.#playback.toggle();
    find("[data-pv]").onclick = () => {
      if (this.#playback.position > RESTART_AFTER_SECONDS) this.#playback.restart();
      else app.switchTo(index - 1);
    };
    find("[data-nx]").onclick = () => app.switchTo(index + 1);
    find(".mus-bar").onclick = event => this.#seek(event);
    this.element._onClose = () => this.#playback.dispose();

    this.setPlaying(Boolean(song.sound));
    this.#playback.start();
  }

  setPlaying(playing) {
    this.#toggle.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    this.#toggle.setAttribute("aria-label", playing ? "일시정지" : "재생");
  }

  setProgress(percent) {
    this.#fill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
  }

  setTime(seconds) {
    this.#current.textContent = timeText(seconds);
    this.#captions.update(seconds);
  }

  setDuration(seconds) {
    this.#duration.textContent = Number.isFinite(seconds) ? timeText(seconds) : "--:--";
  }

  fail() {
    this.setPlaying(false);
    this.#os.notifier.toast("파일을 재생할 수 없습니다.");
  }

  #seek({ currentTarget, clientX }) {
    const { left, width } = currentTarget.getBoundingClientRect();
    if (width <= 0) return;
    this.#playback.seek(Math.max(0, Math.min(1, (clientX - left) / width)));
  }
}
