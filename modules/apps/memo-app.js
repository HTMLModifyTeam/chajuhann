import { h, esc } from "../core/dom.js";

export class MemoApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const memos = this.#os.data.memos || [];
    const screen = h(`<section class="scr"><div class="tbar">메모<small>${memos.length}개</small></div>
      <div class="scroll"><div class="memo-grid">${memos.map((memo, i) => `<button class="memo" data-memo="${i}"><small>${esc(memo.date)}</small>${esc(memo.text)}</button>`).join("")}</div></div></section>`);
    screen.addEventListener("click", event => {
      const button = event.target.closest("[data-memo]");
      if (button) this.#os.stack.push(this.#detail(memos[Number(button.dataset.memo)]));
    });
    return screen;
  }

  #detail({ date, text }) {
    return h(`<section class="scr"><div class="tbar">메모<small>${esc(date)}</small></div><div class="memo-full">${esc(text)}</div></section>`);
  }
}
