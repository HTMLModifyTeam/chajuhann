export class Badges {
  #data;

  constructor(data) {
    this.#data = data;
  }

  get missedCalls() {
    return this.#data.calls.filter(call => call.dir === "missed" && !call.seen).length;
  }

  get unreadMessages() {
    return this.#data.messages.reduce((total, thread) => total + (thread.unread || 0), 0);
  }

  count(appId) {
    if (appId === "phone") return this.missedCalls;
    if (appId === "message") return this.unreadMessages;
    return 0;
  }
}
