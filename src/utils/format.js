/** Định dạng số gọn: 1.2K, 3.4M ... */
export function formatNumber(value) {
  const n = Math.floor(Number(value) || 0);
  const abs = Math.abs(n);
  if (abs < 10000) return n.toLocaleString('en-US');
  const units = [
    { v: 1e12, s: 'T' }, { v: 1e9, s: 'B' }, { v: 1e6, s: 'M' }, { v: 1e3, s: 'K' }
  ];
  for (const u of units) {
    if (abs >= u.v) {
      const x = n / u.v;
      return (x >= 100 ? x.toFixed(0) : x.toFixed(1)).replace(/\.0$/, '') + u.s;
    }
  }
  return String(n);
}

export function formatTime(ts) {
  if (!ts) return '--';
  const d = new Date(ts);
  const pad = (x) => String(x).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function todayKey(date = new Date()) {
  const pad = (x) => String(x).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
