import { $, h, esc } from "../core/dom.js";
import { ICONS } from "../core/icons.js";

export class Notifier {
  #contacts;
  #toastElement = $("#toast");
  #toastTimer;
  #tickerTimer;

  constructor(contacts) {
    this.#contacts = contacts;
  }

  toast = message => {
    this.#toastElement.textContent = message;
    this.#toastElement.hidden = false;
    clearTimeout(this.#toastTimer);
    this.#toastTimer = setTimeout(() => this.#toastElement.hidden = true, 1800);
  };

  dialog(title, body) {
    const dialog = h(`<div class="dlg"><div class="dlg-box"><div class="dlg-t"><i>!</i>${esc(title)}</div><div class="dlg-b">${esc(body)}</div><div class="dlg-k"><button>확인</button></div></div></div>`);
    dialog.querySelector("button").onclick = () => dialog.remove();
    $("#screen").appendChild(dialog);
  }

  ticker(name, text) {
    let ticker = $("#ticker");
    if (!ticker) {
      ticker = h(`<div id="ticker" class="ticker"></div>`);
      $("#screen").appendChild(ticker);
    }
    ticker.innerHTML = `${ICONS.sms}<b>${esc(this.#contacts.nameOf(name))}</b><span>${esc(text)}</span>`;
    ticker.classList.remove("show");
    void ticker.offsetWidth;
    ticker.classList.add("show");
    clearTimeout(this.#tickerTimer);
    this.#tickerTimer = setTimeout(() => ticker.classList.remove("show"), 3200);
  }
}
