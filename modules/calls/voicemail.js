const ORDINALS = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
const WRONG_KEY = "잘못 누르셨습니다. 다시 눌러 주세요.";

const Stage = Object.freeze({ INTRO: 0, PLAYING: 1, MENU: 2, FINISHED: 3 });

export class Voicemail {
  #call;
  #data;
  #audio;
  #isBox;
  #messages;
  #stage = Stage.INTRO;
  #stopMessage = null;

  constructor(call, script) {
    this.#call = call;
    this.#data = call.os.data;
    this.#audio = call.os.audio;
    this.#isBox = script.voicemail === true;
    this.#messages = this.#isBox
      ? (this.#data.voicemailBox || []).map(entry => this.#lookup(entry)).filter(Boolean)
      : [].concat(script.voicemail);
  }

  get #multiple() {
    return this.#isBox || this.#messages.length > 1;
  }

  #lookup(entry) {
    const [name, position] = entry.split("#");
    const voicemail = this.#data.callScripts[name]?.voicemail;
    return voicemail ? [].concat(voicemail)[position ? Number(position) - 1 : 0] : null;
  }

  start() {
    this.#call.later(() => this.#call.say(this.#isBox
      ? "음성 사서함 열람을 원하시면 1번을 눌러 주세요."
      : `이 번호로 남겨진 음성 메시지가 ${this.#messages.length}건 있습니다. 열람을 원하시면 1번을 눌러 주세요.`), 900);
    this.#call.onKey = key => this.#handleKey(key);
  }

  #handleKey(key) {
    if (this.#stage === Stage.PLAYING) return;

    if (!this.#multiple) {
      if (key === "1") this.#play(this.#messages[0], "새 메시지가 1건 있습니다.");
      else this.#call.say(WRONG_KEY);
      return;
    }

    if (this.#stage === Stage.INTRO) {
      if (key === "1") this.#menu();
      else this.#call.say(WRONG_KEY);
      return;
    }

    const choice = Number(key);
    if (choice >= 1 && choice <= this.#messages.length) {
      this.#play(this.#messages[choice - 1], `${ORDINALS[choice - 1]} 번째 메시지입니다.`);
    } else {
      this.#call.say(WRONG_KEY);
    }
  }

  #menu() {
    this.#stage = Stage.MENU;
    const options = this.#messages.map((_, i) => `${ORDINALS[i]} 번째 메시지는 ${i + 1}번`).join(", ");
    this.#call.say(`새 메시지가 ${this.#messages.length}건 있습니다. ${options}을 눌러 주세요.`);
  }

  #guide(text, duration, then) {
    this.#call.say(text);
    this.#call.later(then, duration);
  }

  #play(message, intro) {
    this.#stage = Stage.PLAYING;
    this.#stopMessage?.();
    const announce = () => this.#guide(message.label || "", 3000, () => this.#playContent(message));
    if (intro) this.#guide(intro, 2200, announce);
    else announce();
  }

  #playContent(message) {
    const call = this.#call;
    call.say("");
    const stopSound = message.sound ? this.#audio.playSound(message.sound) : null;
    const stopHum = this.#audio.lineHum();
    this.#stopMessage = () => {
      stopSound?.();
      stopHum();
    };
    call.stops.push(this.#stopMessage);

    (message.lines || []).forEach(line => call.later(() => {
      if (this.#stage !== Stage.PLAYING) return;
      call.say(line.text, line.color);
      call.setSpeaker(!!line.me);
    }, line.at));

    call.later(() => this.#finish(), (message.ms || 19000) + 400);
  }

  #finish() {
    this.#stage = Stage.FINISHED;
    this.#stopMessage?.();
    this.#call.setSpeaker(false);
    this.#call.say(this.#multiple
      ? "메시지가 끝났습니다. 다른 메시지를 들으시려면 번호를, 종료하시려면 통화 종료를 눌러 주세요."
      : "메시지가 끝났습니다. 다시 들으시려면 1번, 종료하시려면 통화 종료를 눌러 주세요.");
  }
}
