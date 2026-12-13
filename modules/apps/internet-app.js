import { h, esc } from "../core/dom.js";
import { tint } from "../core/tint.js";
import { NewsArticle, commentsDisabled } from "./news-article.js";

const EMPTY_PORTAL = { news: [], trends: [], comments: [] };

const pageScreen = (url, content) => h(`<section class="scr web"><div class="urlbar"><span>http://${esc(url)}</span></div><div class="scroll wb">${content}</div></section>`);

const trendHTML = (trend, i) => `<li><em>${i + 1}</em>${esc(trend)}<small>${i < 3 || i % 3 === 0 ? "▲" : "NEW"}</small></li>`;

const headlineHTML = (news, i) => {
  const comments = commentsDisabled(news) ? "" : ` · 댓글 ${news.cm.toLocaleString()}`;
  return `<button class="wb-news" data-art="${i}"><span class="wb-th" style="background:${tint(i + 5)}"></span><span><b>${esc(news.title)}</b><small>${esc(news.press)} · ${esc(news.time)}${comments}</small></span></button>`;
};

export class InternetApp {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open() {
    const portal = this.#os.data.portal || EMPTY_PORTAL;
    const screen = pageScreen(portal.url, `
      <div class="wb-top"><b class="wb-logo">${esc(portal.name)}</b><div class="wb-search"><span>검색어를 입력하세요</span><i>검색</i></div></div>
      <nav class="wb-tabs"><b>뉴스</b><span>연예</span><span>스크립트</span><span>바이러스</span><span>블로그</span></nav>
      <div class="wb-box"><h3>실시간 급상승 검색어</h3><ol class="wb-rank">${portal.trends.map(trendHTML).join("")}</ol></div>
      <div class="wb-box"><h3>많이 본 뉴스</h3>${portal.news.map(headlineHTML).join("")}</div>
      <div class="wb-foot">${esc(portal.name)} · PC버전 · 666 · 로그인</div>`);
    screen.addEventListener("click", event => {
      const button = event.target.closest("[data-art]");
      if (!button) return;
      const article = new NewsArticle(portal, Number(button.dataset.art));
      this.#os.stack.push(pageScreen(article.url, article.html()));
    });
    return screen;
  }
}
