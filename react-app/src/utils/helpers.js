export function hx(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function ini(n) {
  return (n || '')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

export function timeAgo(d) {
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return 'только что';
  if (s < 3600) return Math.floor(s / 60) + ' мин. назад';
  if (s < 86400) return Math.floor(s / 3600) + ' ч. назад';
  if (s < 2592000) return Math.floor(s / 86400) + ' дн. назад';
  return Math.floor(s / 2592000) + ' мес. назад';
}

export function fmtTime(s) {
  if (!s || !Number.isFinite(s)) return '0:00';
  s = Math.floor(s);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function fmtSubs(n) {
  if (n === 0) return '0 подписчиков';
  if (n === 1) return '1 подписчик';
  if (n < 1000) return n + ' подписчиков';
  if (n < 1e6) return (n / 1000).toFixed(1).replace(/\.0$/, '') + ' тыс. подписчиков';
  return (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' млн подписчиков';
}

export function fmtViews(n) {
  if (!n || n === 0) return '0 просмотров';
  if (n < 1000) return n + ' просмотров';
  if (n < 1e6) return (n / 1000).toFixed(1).replace(/\.0$/, '') + ' тыс. просмотров';
  return (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' млн просмотров';
}

export function rndColor() {
  const colors = [
    '#c471ed', '#3ea6ff', '#ff6b35', '#4caf50', '#ff5252',
    '#00bcd4', '#ff9800', '#7c4dff', '#e91e63', '#009688',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export const API_BASE = 'https://server-production-9d11.up.railway.app';
