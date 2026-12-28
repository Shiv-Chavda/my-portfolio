// GitHub renders the public calendar in weekday rows. Tooltips contain the
// actual counts, while data-level is just the colour bucket for that day.
export function parseCalendar(html) {
  const countsById = new Map();
  for (const [, id, label] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on\b/gi,
  )) {
    countsById.set(id, /^no$/i.test(label) ? 0 : Number(label.replaceAll(',', '')));
  }
  const days = [];
  for (const [cell, date] of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d\d-\d\d)"[^>]*>/gi)) {
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    const level = cell.match(/\bdata-level="([0-4])"/)?.[1];
    const count = countsById.get(id);
    if (!level || !Number.isSafeInteger(count) || (level === '0') !== (count === 0)) {
      throw new Error('Unknown contribution cell');
    }
    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const start = days[0]?.date;
  const counts = days.map((day) => day.count);
  const total = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/i,
  )?.[1];
  // Never turn an error page or a changed layout into an empty calendar.
  if (
    days.length < 365 ||
    days.length > 372 ||
    days.some(({ date }, i) => Date.parse(date) !== Date.parse(start) + i * 86400000) ||
    (total && Number(total.replaceAll(',', '')) !== counts.reduce((sum, n) => sum + n, 0))
  )
    throw new Error('Incomplete GitHub calendar');

  return { start, counts, levels: days.map((day) => day.level).join('') };
}
