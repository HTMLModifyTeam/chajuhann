export const pad2 = value => String(value).padStart(2, "0");

export const minSec = seconds => `${Math.floor(seconds / 60)}:${pad2(seconds % 60)}`;

export const durationLabel = seconds => `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;

export const dateKey = date => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const parseDate = text => {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
};
