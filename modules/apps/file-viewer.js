import { h, esc } from "../core/dom.js";
import { RecordingPlayer } from "./recording-player.js";

const tableHTML = rows => `<table>${rows.map((row, i) => {
  const tag = i ? "td" : "th";
  return `<tr>${row.map(cell => `<${tag}>${esc(cell)}</${tag}>`).join("")}</tr>`;
}).join("")}</table>`;

const blockHTML = block => {
  if (block.stamp) return `<div class="dv-stamp">${esc(block.stamp)}</div>`;
  if (block.small) return `<p class="dv-small">${esc(block.small)}</p>`;
  if (block.h) return `<h1>${esc(block.h).replace(/\n/g, "<br>")}</h1>`;
  if (block.h2) return `<h2>${esc(block.h2)}</h2>`;
  if (block.quote) return `<blockquote>${esc(block.quote)}</blockquote>`;
  if (block.table) return tableHTML(block.table);
  return `<p>${esc(block.p || "")}</p>`;
};

const documentScreen = (name, body, titleStyle = ` style="font-size:14px"`) => h(`<section class="scr">
  <div class="tbar"${titleStyle}>${esc(name)}</div>
  <div class="scroll dv">${body}</div>
</section>`);

export class FileViewer {
  #os;

  constructor(os) {
    this.#os = os;
  }

  open(name) {
    const file = this.#os.data.files?.[name] || { blocks: [{ p: "파일을 열 수 없습니다." }] };
    switch (file.fileType) {
      case "audio":
        return new RecordingPlayer(this.#os.audio, name, file).element;
      case "pdf":
        return documentScreen(name, `<div class="dv-page">${(file.blocks || []).map(blockHTML).join("")}</div>`);
      case "txt":
        return documentScreen(name, `<div class="dv-page txt-page">${(file.texts || []).map(text => `<div>${esc(text)}</div>`).join("")}</div>`);
      default:
        return documentScreen(name, "<p>지원하지 않는 파일 형식입니다.</p>", "");
    }
  }
}
