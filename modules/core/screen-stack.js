export class ScreenStack {
  #screens = [];
  #container;

  constructor(container) {
    this.#container = container;
  }

  get size() {
    return this.#screens.length;
  }

  get top() {
    return this.#screens.at(-1);
  }

  includes(screen) {
    return this.#screens.includes(screen);
  }

  forEach(callback) {
    [...this.#screens].forEach(callback);
  }

  push(screen) {
    const previous = this.top;
    screen.classList.add("enter");
    this.#container.appendChild(screen);
    this.#screens.push(screen);
    requestAnimationFrame(() => requestAnimationFrame(() => screen.classList.remove("enter")));
    if (previous) {
      setTimeout(() => {
        if (this.includes(previous) && this.top !== previous) previous.style.visibility = "hidden";
      }, 240);
    }
    return screen;
  }

  pop() {
    if (this.size <= 1) return;
    const screen = this.#screens.pop();
    const previous = this.top;
    previous.style.visibility = "";
    previous._refresh?.();
    screen.classList.add("leave");
    setTimeout(() => screen.remove(), 230);
    screen._onClose?.();
  }

  popToRoot() {
    while (this.size > 1) this.pop();
  }

  remove(screen) {
    if (!this.includes(screen)) return;
    if (this.top === screen) {
      this.pop();
      return;
    }
    this.#screens.splice(this.#screens.indexOf(screen), 1);
    screen.remove();
  }

  reset(root) {
    this.#container.innerHTML = "";
    this.#screens = [];
    this.push(root);
  }
}
