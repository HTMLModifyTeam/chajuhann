import { IncomingCall } from "./incoming-call.js";

const MAX_RETRIES = 2;
const RETRY_MS = 15000;

export class FollowUpCall extends IncomingCall {
  #name;
  #script;
  #tries;

  constructor(os, name, script, tries) {
    super(os, { name, subtitle: os.contacts.numberOf(name), logName: name });
    this.#name = name;
    this.#script = script;
    this.#tries = tries;
  }

  connect() {
    const { audio } = this.os;
    audio.pickup(true);
    this.stops.push(audio.lineHum());
    if (this.#script.sound) this.stops.push(audio.playSound(this.#script.sound));
    this.startDuration();

    let at = this.#script.firstAt || 1200;
    this.#script.lines.forEach(({ text, color, me, ms }) => {
      this.later(() => {
        this.say(text, color);
        this.setSpeaker(!!me);
      }, at);
      at += ms || Math.max(2200, text.length * 120);
    });
    this.later(() => this.close("통화 종료", true), at);
  }

  cutOff() {
    this.line.classList.remove("show");
    [0, 0.25, 0.5].forEach(delay => setTimeout(() => this.os.audio.beep(), delay * 1000));
  }

  afterClose() {
    if (this.answered || this.#tries >= MAX_RETRIES) return;
    setTimeout(() => this.os.calls.followUp(this.#name, this.#script, this.#tries + 1), RETRY_MS);
  }
}
