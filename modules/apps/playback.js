const HANDLERS = ["onplay", "onpause", "onended", "onerror", "ontimeupdate", "onloadedmetadata"];

export class AudioPlayback {
  #audio;
  #view;
  #closed = false;

  constructor(source, view) {
    this.#view = view;
    this.#audio = new Audio(source);
    this.#audio.preload = "metadata";
  }

  get position() {
    return this.#audio.currentTime;
  }

  start() {
    const audio = this.#audio;
    const view = this.#view;
    audio.onplay = () => view.setPlaying(true);
    audio.onpause = () => view.setPlaying(false);
    audio.onloadedmetadata = () => {
      view.setDuration(audio.duration);
      this.#update();
    };
    audio.ontimeupdate = () => this.#update();
    audio.onended = () => {
      view.setPlaying(false);
      view.setTime(audio.duration);
      view.setProgress(100);
    };
    audio.onerror = () => view.fail();
    this.#play();
  }

  toggle() {
    const audio = this.#audio;
    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }
    if (audio.ended) audio.currentTime = 0;
    this.#play();
  }

  restart() {
    this.#audio.currentTime = 0;
    this.#update();
  }

  seek(ratio) {
    const { duration } = this.#audio;
    if (!Number.isFinite(duration) || duration <= 0) return;
    this.#audio.currentTime = ratio * duration;
    this.#update();
  }

  dispose() {
    this.#closed = true;
    HANDLERS.forEach(handler => this.#audio[handler] = null);
    this.#audio.pause();
    this.#audio.removeAttribute("src");
    this.#audio.load();
  }

  #play() {
    this.#audio.play()?.catch(() => {
      if (!this.#closed) this.#view.setPlaying(false);
    });
  }

  #update() {
    const { currentTime, duration } = this.#audio;
    this.#view.setTime(currentTime);
    if (Number.isFinite(duration) && duration > 0) {
      this.#view.setDuration(duration);
      this.#view.setProgress(currentTime / duration * 100);
    }
  }
}

export class SimulatedPlayback {
  position = 0;
  #view;
  #progress = 0;
  #playing = false;
  #timer = null;

  constructor(view) {
    this.#view = view;
  }

  start() {
    this.#setPlaying(true);
    this.#timer = setInterval(() => this.#advance(), 1000);
  }

  toggle() {
    if (!this.#playing && this.#progress >= 100) this.#setProgress(0);
    this.#setPlaying(!this.#playing);
  }

  restart() {}

  seek() {}

  dispose() {
    clearInterval(this.#timer);
  }

  #advance() {
    if (!this.#playing) return;
    this.#setProgress(this.#progress + 0.5);
    if (this.#progress >= 100) this.#setPlaying(false);
  }

  #setPlaying(value) {
    this.#playing = value;
    this.#view.setPlaying(value);
  }

  #setProgress(value) {
    this.#progress = Math.min(100, value);
    this.#view.setProgress(this.#progress);
  }
}
