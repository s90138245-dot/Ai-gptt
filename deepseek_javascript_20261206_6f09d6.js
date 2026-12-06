export function formatNumber(n, decimals = 2) {
  return Number(n).toFixed(decimals);
}
export function formatPercent(n) {
  return (n * 100).toFixed(1) + '%';
}
export function formatDate(d) {
  return new Date(d).toLocaleString('fa-IR');
}
export function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s} ثانیه پیش`;
  if (s < 3600) return `${Math.floor(s/60)} دقیقه پیش`;
  if (s < 86400) return `${Math.floor(s/3600)} ساعت پیش`;
  return `${Math.floor(s/86400)} روز پیش`;
}