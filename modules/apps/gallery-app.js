import { h, esc } from "../core/dom.js";
import { tint } from "../core/tint.js";

const cover = (photo, seed) => photo?.img ? `url('${esc(photo.img)}') center/cover` : tint(seed);

export class GalleryApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const albums = this.#os.data.gallery || [];
    const rows = albums.map(({ album, photos }, i) => `<button class="row" data-album="${i}" style="width:100%;text-align:left"><span class="ph" style="background:${cover(photos[0], i)}"></span><span class="tx"><b>${esc(album)}</b><small>${photos.length}개</small></span></button>`).join("");
    const screen = h(`<section class="scr"><div class="tbar">갤러리</div><div class="scroll list">${rows}</div></section>`);
    screen.addEventListener("click", event => {
      const button = event.target.closest("[data-album]");
      if (button) this.#os.stack.push(this.#album(albums[Number(button.dataset.album)]));
    });
    return screen;
  }

  #album({ album, photos }) {
    const cells = photos.map((photo, i) => `<button data-ph="${i}" style="background:${cover(photo, i + 3)}">${photo.img ? "" : esc(photo.caption || "")}</button>`).join("");
    const screen = h(`<section class="scr"><div class="tbar">${esc(album)}</div><div class="scroll"><div class="gal-grid">${cells}</div></div></section>`);
    screen.addEventListener("click", event => {
      const button = event.target.closest("[data-ph]");
      if (!button) return;
      const index = Number(button.dataset.ph);
      this.#os.stack.push(this.#viewer(photos[index], index));
    });
    return screen;
  }

  #viewer({ img, caption }, index) {
    const style = img ? `background-image:url('${esc(img)}')` : `background:${tint(index + 3)}`;
    return h(`<section class="scr viewer"><div class="pic" style="${style}">${img ? "" : esc(caption || "")}</div></section>`);
  }
}
