import { $ } from "../core/dom.js";
import { Clock } from "../core/clock.js";
import { ICONS } from "../core/icons.js";
import { getRandomNumber } from "../utils.js";

const MISSED_ICON = `<svg viewBox="0 0 20 20"><path d="M3 7l6 6 8-8" fill="none" stroke="#ff4b3e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export class StatusBar {
  #clock;
  #badges;

  constructor({ clock, badges }) {
    this.#clock = clock;
    this.#badges = badges;
  }

  setup(battery) {
    this.#setNetwork();
    this.#setBattery(battery);
    setInterval(this.tick, 1000);
  }

  #setNetwork() {
    $(".net").textContent = `${getRandomNumber(0, 100)}G`;
    document.querySelectorAll("#signalBars .signal-bar").forEach(bar => {
      const height = getRandomNumber(1, 15);
      bar.setAttribute("y", 2 + getRandomNumber(0, 12) - height);
      bar.setAttribute("height", height);
    });
  }

  #setBattery(level) {
    const battery = $("#bat");
    const percent = level ?? 60;
    battery.querySelector("i").style.height = `${Math.max(level > 0 ? 8 : 0, percent)}%`;
    battery.classList.toggle("low", percent < 20);
  }

  updateBadges = () => {
    $("#sbLeft").innerHTML = (this.#badges.missedCalls ? MISSED_ICON : "") + (this.#badges.unreadMessages ? ICONS.sms : "");
    document.querySelectorAll("[data-badge]").forEach(badge => {
      const count = this.#badges.count(badge.dataset.badge);
      badge.textContent = count;
      badge.style.display = count > 0 ? "" : "none";
    });
  };

  tick = () => {
    $("#sbTime").textContent = this.#clock.timeLabel();
    const time = this.#clock.now();
    document.querySelectorAll("[data-now]").forEach(element => {
      element.innerHTML = `${Clock.hourMinute(time)}<small class="lk-ampm">${Clock.ampm(time)}</small>`;
    });
  };
}
