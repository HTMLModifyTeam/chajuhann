import { h, esc } from "../core/dom.js";
import { AVATAR } from "../core/icons.js";
import { ConversationScreen } from "./conversation-screen.js";

export class MessagesApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  conversation(thread) {
    return new ConversationScreen(this.#os, thread).element;
  }

  open() {
    const screen = h(`<section class="scr"><div class="tbar">메시지</div><div class="scroll list" data-list>${this.#rowsHTML()}</div></section>`);
    screen.addEventListener("click", event => {
      const row = event.target.closest("[data-thread]");
      if (row) this.#os.stack.push(this.conversation(this.#os.data.messages[Number(row.dataset.thread)]));
    });
    screen._refresh = () => {
      screen.querySelector("[data-list]").innerHTML = this.#rowsHTML();
    };
    screen._msgList = true;
    return screen;
  }

  #timeColumn(dated, last) {
    const match = dated?.date.match(/(\d+)월 (\d+)일/);
    if (match) {
      const [, month, day] = match;
      const { today } = this.#os.clock;
      if (Number(month) !== today.getMonth() + 1 || Number(day) !== today.getDate()) return `${month}월 ${day}일`;
    }
    return last.time || "";
  }

  #rowsHTML() {
    const { data, contacts } = this.#os;
    const rows = data.messages.map((thread, i) => {
      const latest = thread.msgs.findLast(message => message.text || message.file || message.audio) || {};
      const attachment = latest.file || latest.audio;
      const last = attachment ? { text: `[파일] ${attachment}`, time: latest.time } : latest;
      const dated = thread.msgs.findLast(message => message.date);
      const unread = thread.unread ? `<br><span class="cnt">${thread.unread}</span>` : "";
      return `<button class="row${thread.unread ? " unread" : ""}" data-thread="${i}" style="width:100%;text-align:left"><span class="ph">${AVATAR}</span><span class="tx"><b>${esc(contacts.nameOf(thread.name))}</b><small>${esc(last.text || "")}</small></span><span class="rt">${esc(this.#timeColumn(dated, last))}${unread}</span></button>`;
    });
    return rows.join("") || `<div class="empty">메시지가 없습니다.</div>`;
  }
}
