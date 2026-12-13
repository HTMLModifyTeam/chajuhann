export class Pager {
  #track;
  #count;
  #onChange;
  #index = 0;
  #startX = null;
  #deltaX = 0;
  #moved = false;

  constructor({ wrap, track, count, start = 0, onChange }) {
    this.#track = track;
    this.#count = count;
    this.#onChange = onChange;
    this.go(start, false);
    this.#bind(wrap);
  }

  go(index, animate = true) {
    this.#index = Math.max(0, Math.min(this.#count - 1, index));
    this.#track.style.transition = animate ? "" : "none";
    this.#track.style.transform = `translateX(${-this.#index * 100}%)`;
    this.#onChange(this.#index);
  }

  #bind(wrap) {
    wrap.addEventListener("pointerdown", event => {
      this.#startX = event.clientX;
      this.#deltaX = 0;
      this.#moved = false;
      this.#track.style.transition = "none";
    });
    wrap.addEventListener("pointermove", event => {
      if (this.#startX === null) return;
      this.#deltaX = event.clientX - this.#startX;
      if (Math.abs(this.#deltaX) > 8) this.#moved = true;
      this.#track.style.transform = `translateX(calc(${-this.#index * 100}% + ${this.#deltaX}px))`;
    });
    const release = () => {
      if (this.#startX === null) return;
      this.#startX = null;
      const threshold = wrap.clientWidth * 0.18;
      const step = this.#deltaX < -threshold ? 1 : this.#deltaX > threshold ? -1 : 0;
      this.go(this.#index + step);
    };
    ["pointerup", "pointercancel", "pointerleave"].forEach(type => wrap.addEventListener(type, release));
    wrap.addEventListener("click", event => {
      if (!this.#moved) return;
      event.stopPropagation();
      event.preventDefault();
      this.#moved = false;
    }, true);
  }

  static renderDots(box, count, active) {
    box.innerHTML = Array.from({ length: count }, (_, i) => `<i class="${i === active ? "on" : ""}">${i === active ? i + 1 : ""}</i>`).join("");
  }
}
