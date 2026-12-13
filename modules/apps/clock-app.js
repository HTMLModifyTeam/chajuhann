import { h, esc } from "../core/dom.js";
import { ICONS } from "../core/icons.js";

export class ClockApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const { data, notifier } = this.#os;
    const alarms = data.alarms || [];
    const rows = alarms.map((alarm, i) => `<div class="row"><span class="tx"><b style="font-size:22px;font-weight:300">${esc(alarm.time)}</b><small>${esc(alarm.label)} · ${esc(alarm.repeat || "")}</small></span><button class="tog${alarm.on ? " on" : ""}" data-al="${i}"></button></div>`).join("");
    const screen = h(`<section class="scr"><nav class="tabs"><button class="on">${ICONS.alarm}알람</button><button data-x>${ICONS.globe}세계 시각</button><button data-x>${ICONS.watch}스톱워치</button><button data-x>${ICONS.timer}타이머</button></nav>
      <div class="scroll list">${rows || `<div class="empty">알람이 없습니다.</div>`}</div></section>`);

    screen.querySelectorAll("[data-al]").forEach(button => button.onclick = () => {
      const alarm = alarms[Number(button.dataset.al)];
      alarm.on = !alarm.on;
      button.classList.toggle("on", alarm.on);
      notifier.toast(alarm.on ? "알람이 설정되었습니다." : "알람이 해제되었습니다.");
    });
    screen.querySelectorAll("[data-x]").forEach(button => button.onclick = () => notifier.toast("지원하지 않는 기능입니다."));
    return screen;
  }
}
