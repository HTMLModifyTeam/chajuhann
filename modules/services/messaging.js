export class Messaging {
  #os;

  constructor(os) {
    this.#os = os;
  }

  static gap(text) {
    return 1100 + Math.min(2600, text.length * 45) + Math.random() * 700;
  }

  threadFor(name) {
    return this.#os.data.messages.find(thread => thread.name === name) || { name, msgs: [], _new: true };
  }

  needsDate(thread) {
    return thread.msgs.findLast(message => message.date)?.date !== this.#os.clock.fullDateLabel();
  }

  moveToTop(thread) {
    const { messages } = this.#os.data;
    const index = messages.indexOf(thread);
    if (index >= 0) messages.splice(index, 1);
    messages.unshift(thread);
  }

  deliver = (name, text) => {
    const { data, clock, stack, statusBar, audio, notifier } = this.#os;
    const thread = data.messages.find(item => item.name === name) || { name, msgs: [] };
    const top = stack.top;
    const isOpen = top?._thread === thread;
    const added = [{ text, time: clock.timeLabel() }];
    if (this.needsDate(thread)) added.unshift({ date: clock.fullDateLabel() });

    thread.msgs.push(...added);
    this.moveToTop(thread);
    if (isOpen) added.forEach(message => top._show(message));
    else thread.unread = (thread.unread || 0) + 1;

    stack.forEach(screen => screen._msgList && screen._refresh());
    statusBar.updateBadges();
    audio.smsTone();
    if (!isOpen && !top?.classList.contains("callscr")) notifier.ticker(name, text);
  };
}
