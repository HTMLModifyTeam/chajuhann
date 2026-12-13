import { h, esc } from "../core/dom.js";
import { Messaging } from "../services/messaging.js";
import { randomArray } from "../utils.js";

const FILE_TYPES = ["audio", "pdf", "txt"];
const FILE_BADGES = { audio: "♪", txt: "TXT" };

const normalize = text => text.replace(/[\s.!?~…]+/g, "");

const bubbleHTML = message => {
  const { date, file, audio, fileType, size, text, time, me } = message;
  if (date) return `<div class="date"><span>${esc(date)}</span></div>`;
  const content = file || FILE_TYPES.includes(fileType)
    ? `<button class="b fileb${fileType === "audio" ? " aud" : ""}" data-file="${esc(file || "")}" data-type="${esc(fileType || "pdf")}">
        <i>${FILE_BADGES[fileType] || "PDF"}</i>
        <span><b>${esc(file || audio || "파일")}</b><small>${esc(size || "")}</small></span>
      </button>`
    : `<div class="b">${esc(text || "")}</div>`;
  return `<div class="bub${me ? " me" : ""}">${content}<small>${esc(time || "")}</small></div>`;
};

export class ConversationScreen {
  #os;
  #thread;
  #list;
  #input;
  #sendButton;
  #compose;

  constructor(os, thread) {
    this.#os = os;
    this.#thread = thread;
    thread.unread = 0;
    os.statusBar.updateBadges();

    const { contacts, stack, files } = os;
    const number = contacts.numberOf(thread.name);
    this.element = h(`<section class="scr"><div class="tbar">${esc(contacts.nameOf(thread.name))}<small>${esc(number === thread.name ? "" : number)}</small></div>
      <div class="scroll conv" data-conv>${thread.msgs.map(bubbleHTML).join("")}</div>
      <form class="compose"><input placeholder="메시지 입력" enterkeyhint="send" autocomplete="off"><button>전송</button></form></section>`);
    this.#list = this.element.querySelector("[data-conv]");
    this.#input = this.element.querySelector("input");
    this.#compose = this.element.querySelector(".compose");
    this.#sendButton = this.#compose.querySelector("button");

    if (thread.blocked) this.#lock();
    requestAnimationFrame(() => this.#scrollToEnd());
    this.#list.addEventListener("click", event => {
      const file = event.target.closest("[data-file]");
      if (file) stack.push(files.open(file.dataset.file));
    });
    this.element.querySelector("form").onsubmit = event => {
      event.preventDefault();
      this.#send();
    };
    this.element._thread = thread;
    this.element._show = message => this.#show(message);
  }

  #scrollToEnd() {
    this.#list.scrollTop = this.#list.scrollHeight;
  }

  #show(message) {
    this.#list.insertAdjacentHTML("beforeend", bubbleHTML(message));
    this.#scrollToEnd();
  }

  #add(message) {
    this.#thread.msgs.push(message);
    this.#show(message);
  }

  #lock() {
    this.#input.disabled = this.#sendButton.disabled = true;
    this.#input.value = "";
    this.#input.placeholder = "메시지를 보낼 수 없습니다";
    this.#compose.classList.add("off");
  }

  #send() {
    const text = this.#input.value.trim();
    if (!text) return;
    this.#input.value = "";

    const { clock, messaging } = this.#os;
    const thread = this.#thread;
    if (messaging.needsDate(thread)) this.#add({ date: clock.fullDateLabel() });
    this.#add({ me: true, text, time: clock.timeLabel() });
    delete thread._new;
    messaging.moveToTop(thread);

    if (thread.blocked || this.#autoReply(text)) return;
    this.#scriptedReply();
  }

  #deliverLater(text, delay) {
    setTimeout(() => this.#os.messaging.deliver(this.#thread.name, text), delay);
  }

  #autoReply(text) {
    const rules = this.#os.data.autoReplies?.[this.#thread.name] || [];
    const sent = normalize(text);
    const rule = rules.find(({ match }) => match.some(candidate => normalize(candidate) === sent));
    if (!rule) return false;
    rule.replies.forEach((reply, i) => this.#deliverLater(reply, 1400 + i * 1300));
    return true;
  }

  #scriptedReply() {
    const thread = this.#thread;
    const config = this.#os.data.msgReplies?.[thread.name];
    if (!config) return;

    thread._ri = (thread._ri ?? -1) + 1;
    const turn = thread._ri;
    if (config.block && turn + 1 >= config.block) {
      this.#block();
      return;
    }

    const replies = config.replies || [];
    const batch = turn < replies.length ? replies[turn] : config.loop && [randomArray(config.loop)];
    if (!batch) return;

    let delay = 1400 + Math.random() * 1200;
    [].concat(batch).forEach(reply => {
      this.#deliverLater(reply, delay);
      delay += Messaging.gap(reply);
    });

    if (config.call && !thread._called && turn === replies.length - 1) {
      thread._called = true;
      setTimeout(() => this.#os.calls.followUp(thread.name, config.call), delay + (config.call.after || 6000));
    }
  }

  #block() {
    this.#thread.blocked = true;
    this.#lock();
    setTimeout(() => {
      this.#list.querySelector(".bub.me:last-child")?.classList.add("fail");
      this.#os.notifier.dialog("메시지 전송 실패", "상대방이 회원님의 메시지 수신을 차단하였습니다. 더 이상 메시지를 보낼 수 없습니다.");
    }, 1300);
  }
}
