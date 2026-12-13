import { getRandomNumber } from "../utils.js";
import { Messaging } from "./messaging.js";

const PREFIXES = ["11", "16", "17", "19"];

const randomIndex = (length, previous) => {
  let index;
  do {
    index = getRandomNumber(0, length - 1);
  } while (index === previous && length > 1);
  return index;
};

export class SpamScheduler {
  stopped = false;
  #os;
  #smsRunning = false;
  #callsRunning = false;
  #lastText = -1;
  #lastScript = -1;

  constructor(os) {
    this.#os = os;
  }

  #randomNumber() {
    const { data, contacts } = this.#os;
    let number;
    do {
      number = Math.random() < 0.8
        ? `010-${getRandomNumber(2000, 9999)}-${getRandomNumber(1000, 9999)}`
        : `0${PREFIXES[getRandomNumber(0, 3)]}-${getRandomNumber(200, 999)}-${getRandomNumber(1000, 9999)}`;
    } while (contacts.find(number) || data.messages.some(thread => thread.name === number));
    return number;
  }

  #repeat(minSeconds, maxSeconds, action) {
    setTimeout(() => {
      action();
      this.#repeat(minSeconds, maxSeconds, action);
    }, getRandomNumber(minSeconds, maxSeconds) * 1000);
  }

  startMessages() {
    if (this.#smsRunning || !this.#os.data.stupid?.length) return;
    this.#smsRunning = true;
    this.#repeat(7, 14, () => this.#sendBurst());
  }

  #sendBurst() {
    const { data, messaging } = this.#os;
    const count = getRandomNumber(1, 3);
    const number = this.#randomNumber();
    if (this.stopped) return;
    let delay = 0;
    for (let i = 0; i < count; i++) {
      this.#lastText = randomIndex(data.stupid.length, this.#lastText);
      const text = data.stupid[this.#lastText];
      setTimeout(() => messaging.deliver(number, text), delay);
      delay += Messaging.gap(text);
    }
  }

  startCalls() {
    if (this.#callsRunning) return;
    this.#callsRunning = true;
    this.#repeat(30, 120, () => this.#ring());
  }

  #ring() {
    const { data, calls } = this.#os;
    const scripts = data.rngCalls || [];
    if (calls.busy || this.stopped || !scripts.length) return;
    this.#lastScript = randomIndex(scripts.length, this.#lastScript);
    calls.receiveUnknown(this.#randomNumber(), scripts[this.#lastScript]);
  }
}
