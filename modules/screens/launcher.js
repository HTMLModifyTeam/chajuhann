import { h, esc } from "../core/dom.js";
import { APPS, GLYPHS } from "../core/icons.js";
import { Pager } from "../ui/pager.js";
import { getRandomNumber, randomArray } from "../utils.js";

const HOME_APPS = ["internet", "calendar", "memo", "clock", "gallery", "music"];
const DOCK_APPS = ["phone", "contacts", "message", "apps"];
const DRAWER_APPS = ["phone", "contacts", "message", "internet", "gallery", "calendar", "clock", "memo", "music", "scary"];
const PAGE_SIZE = 16;

export class Launcher {
  #os;

  constructor(os) {
    this.#os = os;
  }

  wallpaperHTML() {
    const { wallpaper } = this.#os.data;
    return wallpaper
      ? `<div class="wall photo" style="background:url('${esc(wallpaper)}') center/cover"></div>`
      : `<div class="wall"></div>`;
  }

  #tile(id) {
    const { a, b } = APPS[id];
    const count = this.#os.badges.count(id);
    const inner = id === "calendar"
      ? `<i class="caltop"></i><span class="calnum">${this.#os.clock.today.getDate()}</span>`
      : `<svg viewBox="0 0 34 34">${GLYPHS[id] || ""}</svg>`;
    return `<span class="ti" style="--a:${a};--b:${b}">${inner}${count ? `<b data-badge="${id}">${count}</b>` : ""}</span>`;
  }

  #buttons(ids) {
    return ids.map(id => `<button class="ap" data-app="${id}">${this.#tile(id)}<span>${esc(APPS[id].label)}</span></button>`).join("");
  }

  home() {
    const { data, clock, statusBar } = this.#os;
    const location = data.location != null ? randomArray(data.location) : "모리오초";
    const widget = `<div class="wg wg-clock"><div><div class="t" data-now></div><div class="d">${clock.dateLabel()}</div></div><div class="w">${location}<b>${getRandomNumber(-9999, 9999)}°</b>매우맑음</div></div>`;
    const screen = h(`<section class="scr home">${this.wallpaperHTML()}
      <div class="hm-dots"></div>
      <div class="hm-pages"><div class="hm-track"><div class="hm-page">${widget}${this.#buttons(HOME_APPS)}</div></div></div>
      <nav class="dock">${this.#buttons(DOCK_APPS)}</nav>
    </section>`);
    screen._refresh = statusBar.updateBadges;
    return screen;
  }

  drawer() {
    const pages = [];
    for (let i = 0; i < DRAWER_APPS.length; i += PAGE_SIZE) pages.push(DRAWER_APPS.slice(i, i + PAGE_SIZE));
    const screen = h(`<section class="scr drawer"><div class="dr-head"></div>
      <div class="hm-pages"><div class="hm-track">${pages.map(page => `<div class="hm-page">${this.#buttons(page)}</div>`).join("")}</div></div></section>`);
    const head = screen.querySelector(".dr-head");
    new Pager({
      wrap: screen.querySelector(".hm-pages"),
      track: screen.querySelector(".hm-track"),
      count: pages.length,
      onChange: index => Pager.renderDots(head, pages.length, index),
    });
    return screen;
  }
}
