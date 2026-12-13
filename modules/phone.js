import { $ } from "./core/dom.js";
import { Clock } from "./core/clock.js";
import { ScreenStack } from "./core/screen-stack.js";
import { AudioEngine } from "./services/audio-engine.js";
import { Badges } from "./services/badges.js";
import { ContactBook } from "./services/contact-book.js";
import { Messaging } from "./services/messaging.js";
import { SpamScheduler } from "./services/spam-scheduler.js";
import { Notifier } from "./ui/notifier.js";
import { StatusBar } from "./ui/status-bar.js";
import { Launcher } from "./screens/launcher.js";
import { LockScreen } from "./screens/lock-screen.js";
import { ContactsApp } from "./apps/contacts-app.js";
import { PhoneApp } from "./apps/phone-app.js";
import { MessagesApp } from "./apps/messages-app.js";
import { FileViewer } from "./apps/file-viewer.js";
import { MemoApp } from "./apps/memo-app.js";
import { CalendarScreen } from "./apps/calendar-screen.js";
import { ScaryApp } from "./apps/scary-app.js";
import { ClockApp } from "./apps/clock-app.js";
import { MusicApp } from "./apps/music-app.js";
import { GalleryApp } from "./apps/gallery-app.js";
import { InternetApp } from "./apps/internet-app.js";
import { CallManager } from "./calls/call-manager.js";
export class Phone {
  #locked = true;
  #layer = $("#phoneLayer");
  #body = $("#body");
  #screens = $("#screens");
  #apps;

  constructor(data) {
    this.data = data;
    this.clock = new Clock(data);
    this.stack = new ScreenStack(this.#screens);
    this.audio = new AudioEngine();
    this.contacts = new ContactBook(data);
    this.badges = new Badges(data);
    this.notifier = new Notifier(this.contacts);
    this.statusBar = new StatusBar(this);
    this.messaging = new Messaging(this);
    this.calls = new CallManager(this);
    this.spam = new SpamScheduler(this);
    this.files = new FileViewer(this);
    this.launcher = new Launcher(this);
    this.contactsApp = new ContactsApp(this);
    this.phoneApp = new PhoneApp(this);
    this.messages = new MessagesApp(this);
    this.#apps = this.#createApps();
  }

  boot() {
    this.statusBar.setup(this.data.battery);
    this.#bindEvents();
    this.clock.start();
    this.spam.startMessages();
    this.spam.startCalls();
    this.audio.wake();
    this.#preloadSounds();
    this.#fit();
    if (!this.stack.size) this.stack.push(new LockScreen(this, () => this.#unlock()).element);
    this.statusBar.updateBadges();
    this.statusBar.tick();
    this.#layer.setAttribute("aria-hidden", "false");
  }

  #createApps() {
    const memo = new MemoApp(this);
    const scary = new ScaryApp(this);
    const clock = new ClockApp(this);
    const music = new MusicApp(this);
    const gallery = new GalleryApp(this);
    const internet = new InternetApp(this);

    return {
      apps: () => this.launcher.drawer(),
      phone: () => this.phoneApp.open(),
      contacts: () => this.contactsApp.open(),
      message: () => this.messages.open(),
      memo: () => memo.open(),
      calendar: () => new CalendarScreen(this).element,
      clock: () => clock.open(),
      music: () => music.open(),
      gallery: () => gallery.open(),
      internet: () => internet.open(),
      scary: () => scary.open(),
    };
  }

  #openApp(id) {
    const create = this.#apps[id];
    if (create) this.stack.push(create());
    else this.notifier.toast("지원하지 않는 기능입니다.");
  }

  #unlock() {
    this.#locked = false;
    this.stack.reset(this.launcher.home());
    this.statusBar.updateBadges();
    this.statusBar.tick();
  }

  #bindEvents() {
    this.#screens.addEventListener("click", event => {
      const button = event.target.closest("[data-app]");
      if (button && !this.#locked) this.#openApp(button.dataset.app);
    });
    document.querySelectorAll("[data-key]").forEach(button => button.addEventListener("click", () => {
      if (this.#locked) return;
      if (button.dataset.key === "back") this.stack.pop();
      else if (button.dataset.key === "home") this.stack.popToRoot();
    }));
    addEventListener("resize", () => this.#fit());
    addEventListener("pointerdown", this.audio.wake, { capture: true });
    addEventListener("keydown", this.audio.wake, { capture: true });
  }

  #fit() {
    if (innerWidth <= 520) {
      this.#body.style.transform = "";
      return;
    }
    const scale = Math.min(1, (innerHeight - 24) / 742, (innerWidth - 24) / 372);
    this.#body.style.transform = `scale(${scale})`;
  }

  #preloadSounds() {
    Object.values(this.data.callScripts || {}).forEach(({ lines = [], pickupSound }) => {
      lines.forEach(line => line?.sound && this.audio.loadSound(line.sound));
      if (pickupSound) this.audio.loadSound(pickupSound);
    });
  }
}
