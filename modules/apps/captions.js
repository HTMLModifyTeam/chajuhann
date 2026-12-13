const DEFAULT_DURATION_MS = 3500;

export class Captions {
  #box;
  #lines;
  #active = null;

  constructor(box, lines) {
    this.#box = box;
    this.#lines = Array.isArray(lines) ? lines : [];
  }

  update(seconds) {
    if (!this.#box) return;
    const ms = seconds * 1000;
    const active = this.#lines.findLast(({ at, ms: length }) => {
      const start = Number(at);
      const duration = Number(length) || DEFAULT_DURATION_MS;
      return Number.isFinite(start) && ms >= start && ms < start + duration;
    }) || null;
    if (active === this.#active) return;
    this.#active = active;
    this.#render(active);
  }

  #render(line) {
    if (!line) {
      this.#box.replaceChildren();
      return;
    }
    const nodes = [];
    if (line.who) {
      const speaker = document.createElement("b");
      speaker.textContent = line.who;
      nodes.push(speaker);
    }
    const text = document.createElement("span");
    text.textContent = line.text || "";
    if (line.fx) text.classList.add("fx");
    nodes.push(text);
    this.#box.replaceChildren(...nodes);
  }
}
