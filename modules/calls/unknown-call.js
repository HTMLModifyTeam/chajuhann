import { IncomingCall } from "./incoming-call.js";

export class UnknownCall extends IncomingCall {
  #lines;

  constructor(os, number, lines) {
    super(os, { name: number, subtitle: "저장되지 않은 번호", logName: number });
    this.#lines = lines;
  }

  connect() {
    const { audio } = this.os;
    audio.pickup();
    this.stops.push(audio.lineHum());
    this.startDuration();

    let at = 1200;
    this.#lines.forEach(text => {
      this.later(() => this.say(text), at);
      at += Math.max(2200, text.length * 120);
    });
    this.later(() => this.line.classList.remove("show"), at);
    this.later(() => this.close(), at + 700);
  }
}
