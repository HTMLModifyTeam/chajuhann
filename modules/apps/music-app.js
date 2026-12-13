import { h, esc } from "../core/dom.js";
import { GLYPHS } from "../core/icons.js";
import { NowPlayingScreen } from "./now-playing-screen.js";

export class MusicApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const songs = this.#os.data.music || [];
    const rows = songs.map((song, i) => `<button class="row" data-song="${i}" style="width:100%;text-align:left"><span class="ph" style="background:linear-gradient(135deg,#3b2a5c,#121019);align-items:center"><svg viewBox="0 0 34 34" style="width:26px;height:26px">${GLYPHS.music}</svg></span><span class="tx"><b>${esc(song.title)}</b><small>${esc(song.artist)}</small></span></button>`).join("");
    const screen = h(`<section class="scr"><div class="tbar">음악<small>${songs.length}곡</small></div>
      <div class="scroll list">${rows || `<div class="empty">음악이 없습니다.</div>`}</div></section>`);
    screen.addEventListener("click", event => {
      const button = event.target.closest("[data-song]");
      if (button) this.play(Number(button.dataset.song));
    });
    return screen;
  }

  play(index) {
    const song = this.#os.data.music?.[index];
    if (song) this.#os.stack.push(new NowPlayingScreen(this.#os, this, index).element);
  }

  switchTo(index) {
    if (!this.#os.data.music?.[index]) return;
    this.#os.stack.pop();
    this.play(index);
  }
}
