const DTMF = {
  1: [697, 1209], 2: [697, 1336], 3: [697, 1477],
  4: [770, 1209], 5: [770, 1336], 6: [770, 1477],
  7: [852, 1209], 8: [852, 1336], 9: [852, 1477],
  "*": [941, 1209], 0: [941, 1336], "#": [941, 1477],
};

const noop = () => {};

const attempt = action => {
  try {
    action();
  } catch {}
};

const once = action => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    action();
  };
};

export class AudioEngine {
  #ctx = null;
  #sounds = new Map();

  wake = () => {
    attempt(() => {
      if (!this.#ctx) this.#ctx = new (window.AudioContext || window.webkitAudioContext)();
      else if (this.#ctx.state === "suspended") this.#ctx.resume();
    });
  };

  #chain(...nodes) {
    nodes.reduce((from, to) => (from.connect(to), to)).connect(this.#ctx.destination);
  }

  #oscillator(frequency) {
    const oscillator = this.#ctx.createOscillator();
    oscillator.frequency.value = frequency;
    return oscillator;
  }

  #gain(value) {
    const gain = this.#ctx.createGain();
    gain.gain.value = value;
    return gain;
  }

  #buffer(seconds, fill) {
    const length = Math.floor(this.#ctx.sampleRate * seconds);
    const buffer = this.#ctx.createBuffer(1, length, this.#ctx.sampleRate);
    fill(buffer.getChannelData(0));
    const source = this.#ctx.createBufferSource();
    source.buffer = buffer;
    return source;
  }

  #note(frequency, start, { type = "sine", peak, decayAt, stopAt }) {
    const oscillator = this.#oscillator(frequency);
    const gain = this.#ctx.createGain();
    oscillator.type = type;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + decayAt);
    this.#chain(oscillator, gain);
    oscillator.start(start);
    oscillator.stop(start + stopAt);
  }

  ringback() {
    if (!this.#ctx) return noop;
    const ctx = this.#ctx;
    attempt(() => {
      if (ctx.state === "suspended") ctx.resume();
    });
    const gain = this.#gain(0);
    gain.connect(ctx.destination);
    const oscillators = [440, 480].map(frequency => {
      const oscillator = this.#oscillator(frequency);
      oscillator.connect(gain);
      oscillator.start();
      return oscillator;
    });
    const cycle = () => {
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.setValueAtTime(0, t + 1);
    };
    cycle();
    const interval = setInterval(cycle, 3000);
    return once(() => {
      clearInterval(interval);
      attempt(() => {
        oscillators.forEach(oscillator => oscillator.stop());
        gain.disconnect();
      });
    });
  }

  ringtone() {
    const play = () => {
      attempt(() => navigator.vibrate?.([400, 200, 400]));
      if (!this.#ctx) return;
      const t = this.#ctx.currentTime;
      [659, 784, 988, 784, 659, 523].forEach((frequency, i) => {
        this.#note(frequency, t + i * 0.16, { type: "triangle", peak: 0.09, decayAt: 0.3, stopAt: 0.32 });
      });
    };
    play();
    const interval = setInterval(play, 2200);
    return once(() => {
      clearInterval(interval);
      attempt(() => navigator.vibrate?.(0));
    });
  }

  smsTone() {
    if (!this.#ctx) return;
    const t = this.#ctx.currentTime;
    [[0, 1320], [0.16, 990]].forEach(([delay, frequency]) => {
      this.#note(frequency, t + delay, { peak: 0.06, decayAt: 0.14, stopAt: 0.16 });
    });
  }

  beep() {
    if (!this.#ctx) return;
    const oscillator = this.#oscillator(1000);
    this.#chain(oscillator, this.#gain(0.06));
    oscillator.start();
    oscillator.stop(this.#ctx.currentTime + 0.6);
  }

  dtmf(key) {
    const frequencies = DTMF[key];
    if (!this.#ctx || !frequencies) return;
    const t = this.#ctx.currentTime;
    const gain = this.#ctx.createGain();
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.setValueAtTime(0, t + 0.14);
    gain.connect(this.#ctx.destination);
    frequencies.forEach(frequency => {
      const oscillator = this.#oscillator(frequency);
      oscillator.connect(gain);
      oscillator.start(t);
      oscillator.stop(t + 0.15);
    });
  }

  loadSound(url) {
    if (!this.#ctx || this.#sounds.has(url)) return;
    this.#sounds.set(url, fetch(url)
      .then(response => response.arrayBuffer())
      .then(data => new Promise((resolve, reject) => this.#ctx.decodeAudioData(data, resolve, reject)))
      .catch(() => null));
  }

  playSound(url) {
    let source = null;
    let stopped = false;
    if (this.#ctx) {
      this.loadSound(url);
      this.#sounds.get(url).then(buffer => {
        if (!buffer || stopped) return;
        source = this.#ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.#ctx.destination);
        source.start();
      });
    }
    return () => {
      stopped = true;
      attempt(() => source?.stop());
    };
  }

  #clack(time, { volume, frequency, decay, duration, thump }) {
    const rate = this.#ctx.sampleRate;
    const noise = this.#buffer(duration, channel => {
      for (let i = 0; i < channel.length; i++) {
        channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * decay));
      }
    });
    const filter = this.#ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 0.8;
    this.#chain(noise, filter, this.#gain(volume));
    noise.start(time);

    const oscillator = this.#ctx.createOscillator();
    const gain = this.#ctx.createGain();
    oscillator.frequency.setValueAtTime(thump, time);
    oscillator.frequency.exponentialRampToValueAtTime(thump * 0.45, time + 0.2);
    gain.gain.setValueAtTime(volume * 0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    this.#chain(oscillator, gain);
    oscillator.start(time);
    oscillator.stop(time + 0.25);
  }

  pickup(hard) {
    if (!this.#ctx) return;
    const t = this.#ctx.currentTime;
    const hits = hard
      ? [
        [0, 0.9, 900, 0.03, 0.2, 90],
        [0.06, 1, 1700, 0.022, 0.2, 130],
        [0.2, 0.45, 2400, 0.012, 0.12, 160],
      ]
      : [
        [0, 0.25, 1500, 0.012, 0.12, 110],
        [0.17, 0.5, 2000, 0.016, 0.16, 150],
      ];
    hits.forEach(([delay, volume, frequency, decay, duration, thump]) => {
      this.#clack(t + delay, { volume, frequency, decay, duration, thump });
    });
  }

  lineHum() {
    if (!this.#ctx) return noop;
    const ctx = this.#ctx;
    const noise = this.#buffer(3, channel => {
      let last = 0;
      for (let i = 0; i < channel.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        channel[i] = last * 3.5;
      }
    });
    noise.loop = true;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 420;
    const hum = this.#oscillator(110);
    const humGain = this.#gain(0.012);
    const master = ctx.createGain();
    const t = ctx.currentTime;
    master.gain.setValueAtTime(0, t);
    master.gain.linearRampToValueAtTime(0.11, t + 0.6);
    noise.connect(lowpass);
    lowpass.connect(master);
    hum.connect(humGain);
    humGain.connect(master);
    master.connect(ctx.destination);
    noise.start();
    hum.start();
    return once(() => {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.25);
      attempt(() => {
        noise.stop(now + 0.3);
        hum.stop(now + 0.3);
      });
    });
  }
}
