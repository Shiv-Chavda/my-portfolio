import { memo, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './contributions.css';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });

function buildCalendar({ start, counts, levels }) {
  const first = new Date(start);
  const offset = first.getUTCDay();
  const weeks = [];
  let total = 0,
    active = 0,
    streak = 0,
    longest = 0,
    peak = 0;
  const days = counts.map((n, i) => {
    const date = new Date(first.getTime() + i * 86400000);
    const day = { index: i, date: dateFormat.format(date), count: n, level: levels[i] };
    const week = Math.floor((i + offset) / 7);
    if (!weeks[week]) {
      const showMonth = date.getUTCDay() === 0 && date.getUTCDate() <= 7;
      weeks.push({ days: [], month: showMonth ? monthFormat.format(date) : '' });
    }
    weeks[week].days.push(day);
    total += n;
    if (n) active++;
    if (n >= counts[peak]) peak = i;
    streak = n ? streak + 1 : 0;
    longest = Math.max(longest, streak);
    return day;
  });
  return { total, active, longest, peak, weeks, days, offset };
}

// Only the two weeks affected by a change in selection need to redraw.
const Week = memo(function Week({ week, offset, selected }) {
  return (
    <div className="gh-week">
      <span className="gh-month">{week.month}</span>
      {week.days.map(({ index, level }, row) => (
        <i
          key={index}
          data-day={index}
          data-level={level}
          style={{ gridRow: row + offset + 1 }}
          className={selected === index ? 'picked' : ''}
        />
      ))}
    </div>
  );
});

export default function ContributionCalendar({ calendar, snapshot }) {
  const { total, active, longest, peak, weeks, days, offset } = useMemo(
    () => buildCalendar(calendar),
    [calendar],
  );
  const [choice, setChoice] = useState(null);
  const selected = choice ?? peak;
  const day = days[selected];
  const last = days.length - 1;
  const detail = day.count + (day.count === 1 ? ' contribution' : ' contributions');

  function point(event) {
    const cell =
      event.pointerType === 'touch'
        ? document.elementFromPoint(event.clientX, event.clientY)
        : event.target;
    if (cell?.dataset.day != null) setChoice(Number(cell.dataset.day));
  }

  return (
    <div className="gh-calendar">
      <div className="gh-stats">
        <div className="gh-total">
          <strong>{total.toLocaleString('en-US')}</strong>
          <div>
            <b>{total === 1 ? 'contribution' : 'contributions'}</b>
            <small>
              {days[0].date} – {days[last].date}
            </small>
          </div>
        </div>
        <div>
          <strong>{active}</strong>
          <small>Active days</small>
        </div>
        <div>
          <strong>{longest}d</strong>
          <small>Longest streak</small>
        </div>
      </div>

      <div className="gh-scrubber">
        <input
          type="range"
          aria-label="Explore daily GitHub contributions"
          min={0}
          max={last}
          value={selected}
          aria-valuetext={day.date + ', ' + detail}
          onChange={(e) => setChoice(Number(e.target.value))}
        />
        <div className="gh-weekdays" aria-hidden="true">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div
          className="gh-weeks"
          style={{ '--weeks': weeks.length }}
          aria-hidden="true"
          onPointerDown={point}
          onPointerMove={point}
        >
          {weeks.map((week, i) => (
            <Week
              key={i}
              week={week}
              offset={i ? 0 : offset}
              selected={Math.floor((selected + offset) / 7) === i ? selected : -1}
            />
          ))}
        </div>
      </div>
      <div className="gh-caption">
        <div className="gh-readout">
          <button aria-label="Previous day" disabled={!selected} onClick={() => setChoice(selected - 1)}>
            <ChevronLeft size={16} />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {day.date} <b>{detail}</b>
          </span>
          <button
            aria-label="Next day"
            disabled={selected === last}
            onClick={() => setChoice(selected + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="gh-key" aria-hidden="true">
          Less{' '}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-level={n} />
          ))}{' '}
          More
        </div>
      </div>
      {snapshot && <p className="gh-snapshot">Saved GitHub activity through {days[last].date}</p>}
    </div>
  );
}
