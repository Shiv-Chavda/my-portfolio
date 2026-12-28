import { test, expect } from '@playwright/test';
import { parseCalendar } from '../lib/github-calendar.js';

test('public calendar parser pairs GitHub tooltips with cells and rejects partial or changed markup', () => {
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const id = 'contribution-day-component-' + i;
    const count = ['1,001 contributions', '1 contribution'][i] ?? 'No contributions';
    return (
      '<td data-date="' +
      date +
      '" id="' +
      id +
      '" data-level="' +
      ([4, 1][i] ?? 0) +
      '"></td>' +
      '<tool-tip for="' +
      id +
      '">' +
      count +
      ' on date.</tool-tip>'
    );
  });
  const page =
    '<h2 id="js-contribution-activity-description">1,002 contributions</h2>' + cells.reverse().join('');
  const calendar = parseCalendar(page);
  expect(calendar.start).toBe('2026-01-01');
  expect(calendar.levels).toBe('41' + '0'.repeat(363));
  expect(calendar.counts.slice(0, 3)).toEqual([1001, 1, 0]);
  expect(() => parseCalendar(page.replace('1,002', '1,003'))).toThrow();
  expect(() => parseCalendar(page.replace('1 contribution on', 'unknown on'))).toThrow();
  expect(() => parseCalendar(page.replace('2026-01-02', '2026-01-01'))).toThrow();
  expect(() => parseCalendar('<body>Service unavailable</body>')).toThrow();
});
