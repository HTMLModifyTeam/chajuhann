import { h } from "../core/dom.js";
import { ICONS } from "../core/icons.js";

export class LockScreen {
  #pattern;
  #svg;
  #message;
  #nodes;
  #path = null;
  #pointer = null;
  #done = false;
  #onUnlock;

  constructor({ clock, badges, launcher }, onUnlock) {
    this.#onUnlock = onUnlock;
    const { missedCalls, unreadMessages } = badges;
    this.element = h(`<section class="scr lock">${launcher.wallpaperHTML()}
      <div class="lk-clock"><div class="lk-time" data-now></div><div class="lk-date">${clock.dateLabel()}</div></div>
      <div class="lk-noti">
        ${missedCalls ? `<div>${ICONS.missed}부재중 전화 ${missedCalls}통</div>` : ""}
        ${unreadMessages ? `<div>${ICONS.sms}새 메시지 ${unreadMessages}개</div>` : ""}
      </div>
      <div class="lk-pat"><p data-msg>잠금 해제 패턴을 망치세요</p><div class="pat" data-pat><svg data-svg></svg>${Array.from({ length: 9 }, (_, i) => `<i data-d="${i}"></i>`).join("")}</div></div>
    </section>`);
    this.#pattern = this.element.querySelector("[data-pat]");
    this.#svg = this.element.querySelector("[data-svg]");
    this.#message = this.element.querySelector("[data-msg]");
    this.#nodes = [...this.#pattern.querySelectorAll("i")];
    this.#bind();
  }

  #bind() {
    this.#pattern.addEventListener("pointerdown", event => {
      if (this.#done) return;
      this.#path = [];
      this.#pattern.setPointerCapture(event.pointerId);
      this.#track(event);
      this.#message.textContent = "완료되면 손가락을 떼세요";
      this.#draw();
    });
    this.#pattern.addEventListener("pointermove", event => {
      if (!this.#path || this.#done) return;
      this.#track(event);
      this.#draw();
    });
    const release = () => this.#finish();
    this.#pattern.addEventListener("pointerup", release);
    this.#pattern.addEventListener("pointercancel", release);
  }

  #track({ clientX, clientY }) {
    const box = this.#pattern.getBoundingClientRect();
    this.#pointer = [clientX - box.left, clientY - box.top];
    this.#add(this.#hit(...this.#pointer, box.width));
  }

  #center(index) {
    const box = this.#pattern.getBoundingClientRect();
    const node = this.#nodes[index].getBoundingClientRect();
    return [node.left + node.width / 2 - box.left, node.top + node.height / 2 - box.top];
  }

  #hit(x, y, width) {
    return this.#nodes.findIndex((_, i) => {
      const [cx, cy] = this.#center(i);
      return Math.hypot(x - cx, y - cy) < width / 7.5;
    });
  }

  #add(index) {
    if (index < 0 || this.#path.includes(index)) return;
    const last = this.#path.at(-1);
    if (last !== undefined) {
      const middle = (last + index) / 2;
      const columnGap = Math.abs((last % 3) - (index % 3));
      const rowGap = Math.abs(Math.floor(last / 3) - Math.floor(index / 3));
      if (Number.isInteger(middle) && columnGap !== 1 && rowGap !== 1 && !this.#path.includes(middle)) this.#path.push(middle);
    }
    this.#path.push(index);
    try {
      navigator.vibrate?.(12);
    } catch {}
  }

  #draw(state = "") {
    const { width, height } = this.#pattern.getBoundingClientRect();
    this.#svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const points = (this.#path || []).map(index => this.#center(index));
    if (this.#pointer && points.length && !state) points.push(this.#pointer);
    this.#svg.innerHTML = points.length > 1 ? `<polyline points="${points.map(point => point.join(",")).join(" ")}" class="${state}"/>` : "";
    this.#nodes.forEach((node, i) => {
      node.className = this.#path?.includes(i) ? `on ${state}` : "";
    });
  }

  #finish() {
    if (!this.#path || this.#done) return;
    this.#pointer = null;
    this.#done = true;
    this.#message.textContent = "패턴이 틀렸습니다. 시스템이 심하게 손상되었습니다.";
    this.#draw("ok");
    setTimeout(this.#onUnlock, 350);
  }
}
