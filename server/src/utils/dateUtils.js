function toMidnight(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function countBusinessDays(start, end) {
  const from = toMidnight(start);
  const to = toMidnight(end);
  let count = 0;
  const cursor = new Date(from);
  while (cursor <= to) {
    if (!isWeekend(cursor)) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  const aFrom = toMidnight(aStart);
  const aTo = toMidnight(aEnd);
  const bFrom = toMidnight(bStart);
  const bTo = toMidnight(bEnd);
  return aFrom <= bTo && bFrom <= aTo;
}

module.exports = { toMidnight, isWeekend, countBusinessDays, rangesOverlap };
