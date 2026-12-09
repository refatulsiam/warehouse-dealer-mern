// Date helpers - all daily accounting is in Asia/Dhaka (UTC+06:00)
function todayDhaka() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}
function dayRange(dateStr) {
  const d = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : todayDhaka();
  const start = new Date(d + 'T00:00:00+06:00');
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { dateStr: d, start, end };
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00+06:00');
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}
module.exports = { todayDhaka, dayRange, addDays };
