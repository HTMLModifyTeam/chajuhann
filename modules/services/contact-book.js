import { esc } from "../core/dom.js";
import { AVATAR } from "../core/icons.js";

const INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const SINGLE_INITIALS = { ㄲ: "ㄱ", ㄸ: "ㄷ", ㅃ: "ㅂ", ㅆ: "ㅅ", ㅉ: "ㅈ" };

export class ContactBook {
  #data;

  constructor(data) {
    this.#data = data;
  }

  get count() {
    return this.#data.contacts.length;
  }

  find(query) {
    return this.#data.contacts.find(contact => contact.name === query || contact.number === query);
  }

  nameOf(query) {
    return this.find(query)?.name || query;
  }

  numberOf(query) {
    return this.find(query)?.number || query;
  }

  static initial(name) {
    const code = name.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const initial = INITIALS[Math.floor((code - 0xac00) / 588)];
      return SINGLE_INITIALS[initial] || initial;
    }
    return /[a-z]/i.test(name[0]) ? name[0].toUpperCase() : "#";
  }

  rowsHTML() {
    const sorted = [...this.#data.contacts].sort((a, b) => a.name.localeCompare(b.name, "ko"));
    let section = "";
    const rows = sorted.map(({ name, number }) => {
      const initial = ContactBook.initial(name);
      const header = initial === section ? "" : `<div class="sec">${initial}</div>`;
      section = initial;
      return `${header}<button class="row" data-contact="${esc(name)}" style="width:100%;text-align:left"><span class="ph">${AVATAR}</span><span class="tx"><b>${esc(name)}</b><small>${esc(number)}</small></span></button>`;
    });
    return rows.join("") || `<div class="empty">연락처가 없습니다.</div>`;
  }
}
