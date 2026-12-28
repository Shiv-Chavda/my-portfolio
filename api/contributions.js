import { parseCalendar } from '../lib/github-calendar.js';
import { profile } from '../src/data/content.js';

export default async function contributions(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET');
    res.end();
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const url = 'https://github.com/users/' + encodeURIComponent(profile.githubUser) + '/contributions';
    const response = await fetch(url, {
      headers: { Accept: 'text/html', 'Accept-Language': 'en', 'User-Agent': 'Shiv-Chavda-Portfolio' },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error('GitHub unavailable');
    const calendar = parseCalendar(await response.text());
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    res.end(JSON.stringify(calendar));
  } catch {
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: 'Calendar unavailable' }));
  }
}
