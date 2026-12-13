import { paint } from "../core/dom.js";
import { durationLabel } from "../core/format.js";
import { CallScreen } from "./call-screen.js";
import { Voicemail } from "./voicemail.js";

export class OutgoingCall extends CallScreen {
  #target;
  #name;
  #number;
  #script;
  #stopRing;
  #ended = false;

  constructor(os, { target, name, number, script }) {
    super(os, { name, subtitle: name === number ? "" : number });
    this.#target = target;
    this.#name = name;
    this.#number = number;
    this.#script = script;
  }

  start() {
    this.#stopRing = this.os.audio.ringback();
    this.element._onClose = () => this.#dispose();
    this.find("[data-end]").onclick = () => this.#end();

    if (this.#script) {
      this.later(() => this.#connect(), this.#script.ringMs || 2600);
    } else {
      this.later(() => {
        this.#stopRing();
        this.say("전화를 받지 않아 소리샘으로 연결됩니다.");
      }, 4200);
      this.later(() => this.#end(), 7000);
    }
    this.os.stack.push(this.element);
  }

  say(text, color) {
    if (!this.#script?.stack) {
      super.say(text, color);
      return;
    }
    const previous = [...this.line.children];
    const tops = previous.map(node => node.getBoundingClientRect().top);
    const entry = document.createElement("div");
    entry.className = "ln";
    entry.textContent = text;
    paint(entry, color);
    this.line.appendChild(entry);
    previous.forEach((node, i) => {
      const offset = tops[i] - node.getBoundingClientRect().top;
      if (offset) {
        node.animate([{ transform: `translateY(${offset}px)` }, { transform: "none" }], { duration: 380, easing: "ease-out" });
      }
    });
    requestAnimationFrame(() => entry.classList.add("in"));
    this.line.classList.add("show");
  }

  #connect() {
    const { audio } = this.os;
    const script = this.#script;
    this.#stopRing();

    if (!script.dead) {
      audio.pickup(script.hardPickup);
      if (!script.voicemail) this.stops.push(audio.lineHum());
      if (script.pickupSound) this.stops.push(audio.playSound(script.pickupSound));
      this.startDuration();
    }

    if (script.voicemail) new Voicemail(this, script).start();
    else this.#playScript();
  }

  #playScript() {
    const { audio } = this.os;
    let at = this.#script.firstAt || 900;
    (this.#script.lines || []).forEach(line => {
      const entry = typeof line === "string" ? { text: line } : line;
      this.later(() => {
        if (entry?.beep) audio.beep();
        if (entry?.sound) this.stops.push(audio.playSound(entry.sound));
        this.say(entry?.text, entry?.color);
        this.setSpeaker(!!entry?.me);
      }, at);
      at += entry?.ms || 2600;
    });
    this.later(() => {
      this.line.style.color = "#fff";
      this.line.classList.remove("show");
    }, at);
    this.later(() => this.#end(), at + 900);
  }

  #end() {
    if (this.#ended) return;
    this.#ended = true;
    this.clearTimers();
    this.#stopRing();
    this.stopSounds();

    const { data, contacts, clock, stack, calls } = this.os;
    data.calls.unshift({
      name: contacts.find(this.#target) ? this.#name : this.#number,
      dir: "out",
      when: clock.timeLabel(),
      length: this.answered ? durationLabel(this.seconds) : "",
    });
    this.state.textContent = "통화 종료";
    setTimeout(() => stack.remove(this.element), 900);
    calls.busy = false;
  }

  #dispose() {
    this.os.calls.busy = false;
    this.#stopRing();
    this.stopSounds();
    if (this.#ended) return;
    this.#ended = true;
    this.clearTimers();
  }
}
