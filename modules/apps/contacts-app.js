import { h, esc } from "../core/dom.js";
import { AVATAR } from "../core/icons.js";

export class ContactsApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const { contacts } = this.#os;
    const screen = h(`<section class="scr"><div class="tbar">연락처<small>${contacts.count}개</small></div><div class="scroll list">${contacts.rowsHTML()}</div></section>`);
    screen.addEventListener("click", event => this.handleClick(event));
    return screen;
  }

  handleClick(event) {
    const row = event.target.closest("[data-contact]");
    if (row) this.#os.stack.push(this.#detail(row.dataset.contact));
  }

  #detail(query) {
    const { contacts, calls, messages, messaging, stack } = this.#os;
    const { name, number } = contacts.find(query) || { name: query, number: query };
    const screen = h(`<section class="scr"><div class="tbar">${esc(name)}</div>
      <div class="detail"><span class="ph">${AVATAR}</span><div><b>${esc(name)}</b></div></div>
      <div class="scroll list"><div class="row"><span class="tx"><small>휴대폰</small><b>${esc(number)}</b></span></div></div>
      <div class="btnbar"><button class="green" data-call>통화</button><button data-sms>메시지</button></div></section>`);
    screen.querySelector("[data-call]").onclick = () => calls.place(name);
    screen.querySelector("[data-sms]").onclick = () => stack.push(messages.conversation(messaging.threadFor(name)));
    return screen;
  }
}
