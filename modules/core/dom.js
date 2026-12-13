const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export const $ = selector => document.querySelector(selector);

export const h = html => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
};

export const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ESCAPES[char]);

export const paint = (element, color) => {
  if (color) element.style.setProperty("color", color, "important");
  else element.style.removeProperty("color");
};
