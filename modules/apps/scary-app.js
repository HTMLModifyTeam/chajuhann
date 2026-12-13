import { h } from "../core/dom.js";
import { randomUnicode } from "../utils.js";

export class ScaryApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const { data, spam, messaging, statusBar } = this.#os;
    const element = h(`
      <div class="scary-app">
        데이토
        <br><br>안녕하세요.
        <br>저는 ███이에요.
        <br>저는 ??세, 여성.
        <br>내 기능들을 사용해 보세요.
        <br><br>
        <label for="stop_sms">받는 문자 정지하기
        <input type="checkbox" id="stop_sms" name="stop_sms" /></label>
        <br>
        <button id="erase_messages" type="button">문자 기록 지우기</button>
        <br>
        <button id="unknown_msg" type="button">알 수 없는 메시지에 받기</button>
      </div>
    `);

    element.querySelector("#erase_messages").onclick = () => {
      data.messages = [];
      statusBar.updateBadges();
    };
    element.querySelector("#unknown_msg").onclick = () => messaging.deliver("알 수 없음", randomUnicode(10));

    const checkbox = element.querySelector("#stop_sms");
    checkbox.checked = spam.stopped;
    checkbox.addEventListener("change", () => spam.stopped = checkbox.checked);

    return element;
  }
}
