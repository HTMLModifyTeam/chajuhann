import { esc } from "../core/dom.js";
import { tint } from "../core/tint.js";

const AGES = ["방금 전", "3분 전", "12분 전", "27분 전", "41분 전", "1시간 전", "1시간 전", "2시간 전", "3시간 전"];
const BEST_COUNT = 2;

export const commentsDisabled = news => news.disable_comment === true;

export class NewsArticle {
  #portal;
  #news;
  #index;

  constructor(portal, index) {
    this.#portal = portal;
    this.#news = portal.news[index];
    this.#index = index;
  }

  get url() {
    return `${this.#portal.url}/news.html?id=${this.#index}`;
  }

  html() {
    const { title, press, time, body, photo } = this.#news;
    return ` 
      <div class="wb-top sm"><b class="wb-logo">${esc(this.#portal.name)} 뉴스</b></div>
      <article class="wb-art"><h1>${esc(title)}</h1><p class="wb-meta">${esc(press)} | 입력 ${esc(time)}</p>` +
        (photo === null ? '' : `<div class="wb-img" style="background:${tint(this.#index + 5)}">${photo ? `<img src="${esc(photo)}" alt="">` : "사진"}</div>`) +
        `${body.map(paragraph => `<p>${esc(paragraph)}</p>`).join("")}
        <p class="wb-rep">${esc(press)} 기자 · 무단 전재 및 재배포 금지</p></article>${this.#commentsHTML()}`;
  }

  #commentsHTML() {
    if (commentsDisabled(this.#news)) return "";
    const comments = (this.#news.comments || []).map(comment => typeof comment === "string" ? { text: comment } : comment);
    return `<div class="wb-box"><h3>댓글 <em>${this.#news.cm.toLocaleString()}</em></h3>
      ${comments.map((comment, i) => this.#commentHTML(comment, i)).join("")}
      <div class="wb-more">댓글 더보기 ▼</div></div>`;
  }

  #commentHTML(comment, position) {
    const i = this.#index;
    const { nicks } = this.#portal;
    const isBest = position < BEST_COUNT;
    const nick = nicks[(i * 5 + position * 7) % nicks.length];
    const likes = comment.likes ?? (isBest ? 1800 - position * 430 : 0) + (((i + 3) * (position + 7) * 37) % 600 + 12);
    const dislikes = comment.dislikes ?? ((i + 1) * (position + 2) * 13) % (comment.text.includes("ㅋ") ? 40 : 260);
    const replies = comment.replys ?? ((i + position) * 7) % 40 + 2;
    const replyLabel = comment.replys || position % 3 === 1 ? ` · 답글 ${replies}` : "";
    return `<div class="wb-cm${isBest ? " best" : ""}">${isBest ? `<em class="bst">BEST</em>` : ""}<b>${esc(nick)}</b><small>${AGES[position] || "5시간 전"}</small><p>${esc(comment.text)}</p><span>공감 ${likes} · 비공감 ${dislikes}${replyLabel}</span></div>`;
  }
}