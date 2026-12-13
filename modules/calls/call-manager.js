import { OutgoingCall } from "./outgoing-call.js";
import { UnknownCall } from "./unknown-call.js";
import { FollowUpCall } from "./follow-up-call.js";

const VOICEMAIL_NAME = "음성사서함";
const digitsOnly = value => String(value).replace(/\D/g, "");

export class CallManager {
  busy = false;
  #os;

  constructor(os) {
    this.#os = os;
  }

  place(target) {
    const { contacts, notifier } = this.#os;
    const isVoicemail = target === "1" || target === VOICEMAIL_NAME;
    const name = isVoicemail ? VOICEMAIL_NAME : contacts.nameOf(target);
    const number = isVoicemail ? "소리샘" : contacts.numberOf(target);

    if (!isVoicemail && this.#isBlocked(name, number)) {
      notifier.dialog("통화 연결 실패", "상대방의 요청으로 이 번호와의 통화가 제한되었습니다. 전화를 걸 수 없습니다.");
      return;
    }

    this.busy = true;
    const script = isVoicemail
      ? this.#nextTake({ ringMs: 1500, voicemail: true, lines: [] })
      : this.#nextTake(this.#findScript(name, number));
    new OutgoingCall(this.#os, { target, name, number, script }).start();
  }

  receiveUnknown(number, lines) {
    this.busy = true;
    new UnknownCall(this.#os, number, lines).start();
  }

  followUp(name, script, tries = 0) {
    if (this.busy) {
      setTimeout(() => this.followUp(name, script, tries), 4000);
      return;
    }
    this.busy = true;
    new FollowUpCall(this.#os, name, script, tries).start();
  }

  #isBlocked(name, number) {
    const { data } = this.#os;
    if (data.msgReplies?.[name]?.allowCall) return false;
    return data.messages.some(thread => thread.blocked && (thread.name === name || thread.name === number));
  }

  #findScript(name, number) {
    const scripts = this.#os.data.callScripts || {};
    return scripts[name]
      || scripts[number]
      || Object.entries(scripts).find(([key]) => digitsOnly(key) && digitsOnly(key) === digitsOnly(number))?.[1];
  }

  #nextTake(script) {
    if (!script) return script;
    script._n = (script._n || 0) + 1;
    if (script._n < 2 || !script.again) return script;
    const { again } = script;
    return again.reject ? { ringMs: again.ringMs || 1800, dead: true, lines: [] } : again;
  }
}
