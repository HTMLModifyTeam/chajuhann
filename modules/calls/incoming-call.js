import { durationLabel } from "../core/format.js";
import { CallScreen } from "./call-screen.js";

const MISSED_AFTER_MS = 30000;

export class IncomingCall extends CallScreen {
  #logName;
  #stopRing;
  #closed = false;

  constructor(os, { name, subtitle, logName }) {
    super(os, { name, subtitle, incoming: true });
    this.#logName = logName;
  }

  start() {
    this.#stopRing = this.os.audio.ringtone();
    this.element._onClose = () => this.close();
    this.find("[data-no]").onclick = () => this.close("거절됨");
    this.find("[data-end]").onclick = () => this.close();
    this.find("[data-ok]").onclick = () => this.#answer();
    this.later(() => {
      if (!this.answered) this.close("부재중 전화");
    }, MISSED_AFTER_MS);
    this.os.stack.push(this.element);
  }

  #answer() {
    this.#stopRing();
    this.find("[data-btns]").hidden = true;
    this.find("[data-grid]").hidden = false;
    this.connect();
  }

  close(label, cut = false) {
    if (this.#closed) return;
    this.#closed = true;
    this.#stopRing();
    this.clearTimers();
    this.stopSounds();
    this.#log();

    const { statusBar, stack, calls } = this.os;
    statusBar.updateBadges();
    stack.forEach(screen => screen !== this.element && screen._refresh?.());
    this.state.textContent = label || "통화 종료";
    this.find("[data-btns]").hidden = true;
    if (cut) this.cutOff();

    setTimeout(() => {
      stack.remove(this.element);
      calls.busy = false;
      this.afterClose();
    }, cut ? 1600 : 900);
  }

  #log() {
    const { data, clock } = this.os;
    const entry = { name: this.#logName, dir: this.answered ? "in" : "missed", when: clock.timeLabel() };
    if (this.answered) entry.length = durationLabel(this.seconds);
    data.calls.unshift(entry);
  }

  connect() {
    throw new Error("connect() must be implemented by a subclass");
  }

  cutOff() {}

  afterClose() {}
}
