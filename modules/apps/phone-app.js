import { h, esc } from "../core/dom.js";
import { ICONS } from "../core/icons.js";
import { fmtNum } from "../utils.js";

const LETTERS = { 1: "∞", 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ", 0: "+" };
export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const MAX_DIGITS = 16;
const LONG_PRESS_MS = 650;

export class PhoneApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open(initialTab = "keypad") {
    const screen = h(`<section class="scr">
      <nav class="tabs"><button data-tab="keypad">${ICONS.keypad}키패드</button><button data-tab="log">${ICONS.log}통화기록</button><button data-tab="contacts">${ICONS.person}연락처</button></nav>
      <div class="dial" data-body></div></section>`);
    const body = screen.querySelector("[data-body]");
    const tabs = screen.querySelectorAll("[data-tab]");
    const state = { number: "", tab: initialTab };
    const views = {
      keypad: () => this.#renderKeypad(body, state),
      log: () => this.#renderLog(body),
      contacts: () => this.#renderContacts(body),
    };
    const render = tab => {
      tabs.forEach(button => button.classList.toggle("on", button.dataset.tab === tab));
      body.onclick = null;
      views[tab]();
      state.tab = tab;
    };
    tabs.forEach(button => button.onclick = () => render(button.dataset.tab));
    screen._refresh = () => {
      if (state.tab === "log") render("log");
    };
    render(initialTab);
    return screen;
  }

  #renderKeypad(body, state) {
    const { audio, calls, contacts, messages, messaging, stack } = this.#os;
    body.innerHTML = `<div class="dial-num" data-num></div><div class="dial-pad">${KEYS.map(key => `<button data-k="${key}">${key}<small>${LETTERS[key] || "&nbsp;"}</small></button>`).join("")}</div>
      <div class="dial-act"><button data-dsms>${ICONS.sms}</button><button class="call" data-dcall>${ICONS.handset}</button><button data-del>${ICONS.back}</button></div>`;

    const display = body.querySelector("[data-num]");
    const show = () => {
      display.textContent = fmtNum(state.number) || "번호를 입력하세요";
      display.classList.toggle("empty", !state.number);
    };
    show();

    body.querySelectorAll("[data-k]").forEach(button => {
      const key = button.dataset.k;
      let timer = null;
      let longPressed = false;
      button.onpointerdown = () => {
        longPressed = false;
        if (key === "1" && !state.number) {
          timer = setTimeout(() => {
            longPressed = true;
            calls.place("1");
          }, LONG_PRESS_MS);
        }
      };
      button.onpointerup = button.onpointerleave = () => clearTimeout(timer);
      button.onclick = () => {
        if (longPressed) return;
        audio.dtmf(key);
        if (state.number.length < MAX_DIGITS) state.number += key;
        show();
      };
    });

    body.querySelector("[data-del]").onclick = () => {
      state.number = state.number.slice(0, -1);
      show();
    };
    body.querySelector("[data-dcall]").onclick = () => {
      if (state.number) {
        calls.place(fmtNum(state.number));
        return;
      }
      const lastOutgoing = this.#os.data.calls.find(call => call.dir === "out");
      if (!lastOutgoing) return;
      state.number = contacts.numberOf(lastOutgoing.name);
      show();
    };
    body.querySelector("[data-dsms]").onclick = () => {
      if (state.number) stack.push(messages.conversation(messaging.threadFor(contacts.nameOf(state.number))));
    };
  }

  #callRowsHTML() {
    const { data, contacts } = this.#os;
    const rows = data.calls.map((call, i) => {
      const missed = call.dir === "missed" ? "color:#ff6b5e" : "";
      const count = call.count > 1 ? ` (${call.count})` : "";
      const number = contacts.find(call.name) ? contacts.numberOf(call.name) : "저장되지 않은 번호";
      const length = call.length ? ` · ${esc(call.length)}` : "";
      return `<button class="row" data-callrow="${i}" style="width:100%;text-align:left">${ICONS[call.dir] || ICONS.in}<span class="tx"><b style="${missed}">${esc(contacts.nameOf(call.name))}${count}</b><small>${esc(number)}${length}</small></span><span class="rt">${esc(call.when)}</span></button>`;
    });
    return rows.join("") || `<div class="empty">통화 기록이 없습니다.</div>`;
  }

  #renderLog(body) {
    const { data, statusBar, calls } = this.#os;
    data.calls.filter(call => call.dir === "missed").forEach(call => call.seen = true);
    statusBar.updateBadges();
    body.innerHTML = `<div class="scroll list">${this.#callRowsHTML()}</div>`;
    body.onclick = event => {
      const row = event.target.closest("[data-callrow]");
      if (row) calls.place(data.calls[Number(row.dataset.callrow)].name);
    };
  }

  #renderContacts(body) {
    const { contacts, contactsApp } = this.#os;
    body.innerHTML = `<div class="scroll list">${contacts.rowsHTML()}</div>`;
    body.onclick = event => contactsApp.handleClick(event);
  }
}
