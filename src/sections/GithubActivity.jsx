import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, GitBranch, GitCommitHorizontal } from 'lucide-react';
import Heading from '../components/Heading';
import { profile } from '../data/content';
import { Github } from '../components/Marks';
import ContributionCalendar from '../components/ContributionCalendar';
import savedCalendar from '../data/contributions.json';

const CACHE = 'gh-repos';
const colors = ['#1bb6bd', '#ff3957', '#ffbd35', '#9474ed', '#42bf83', '#fb8338', '#939299'];

const ago = (date) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date)) / 60000));
  const days = Math.floor(minutes / 1440);
  const f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (minutes < 1) return 'just now';
  if (minutes < 60) return f.format(-minutes, 'minute');
  if (!days) return f.format(-Math.floor(minutes / 60), 'hour');
  if (days < 30) return f.format(-days, 'day');
  if (days < 365) return f.format(-Math.floor(days / 30), 'month');
  return f.format(-Math.floor(days / 365), 'year');
};

async function loadRepos() {
  try {
    const cached = sessionStorage.getItem(CACHE);
    if (cached) return JSON.parse(cached);
  } catch {
    /* storage can be blocked */
  }
  const res = await fetch(
    `https://api.github.com/users/${profile.githubUser}/repos?per_page=100&sort=pushed`,
  );
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const repos = (await res.json())
    .filter((r) => !r.fork)
    .map((r) => ({
      name: r.name,
      url: r.html_url,
      language: r.language,
      pushed: r.pushed_at,
      about: r.description,
    }));
  try {
    sessionStorage.setItem(CACHE, JSON.stringify(repos));
  } catch {
    /* storage can be blocked */
  }
  return repos;
}

async function getCalendar() {
  const result = await fetch('/api/contributions', { signal: AbortSignal.timeout(8500) });
  if (!result.ok) throw new Error('Calendar unavailable');
  const data = await result.json();
  if (
    !Number.isFinite(Date.parse(data?.start)) ||
    !Array.isArray(data.counts) ||
    data.counts.length < 365 ||
    data.counts.length > 372 ||
    !data.counts.every((n) => Number.isSafeInteger(n) && n >= 0) ||
    data.levels?.length !== data.counts.length ||
    !/^[0-4]+$/.test(data.levels)
  )
    throw new Error('Invalid contribution data');
  return data;
}

async function getPush() {
  const response = await fetch('https://api.github.com/users/' + profile.githubUser + '/events/public', {
    signal: AbortSignal.timeout(6500),
  });
  if (!response.ok) return null;
  const events = await response.json();
  return events.find(
    (event) =>
      event.public &&
      event.type === 'PushEvent' &&
      /^[\w.-]+\/[\w.-]+$/.test(event.repo?.name) &&
      event.payload?.ref?.startsWith('refs/heads/') &&
      /^[a-f0-9]{40}$/.test(event.payload.head) &&
      Number.isFinite(Date.parse(event.created_at)),
  );
}

function LatestPush({ push }) {
  const { repo, payload, created_at: time } = push;
  return (
    <a
      className="gh-push"
      href={'https://github.com/' + repo.name + '/commit/' + payload.head}
      target="_blank"
      rel="noreferrer"
    >
      <span>
        <GitCommitHorizontal size={20} aria-hidden="true" /> Latest public push
      </span>
      <strong>{repo.name.split('/')[1]}</strong>
      <span>
        <GitBranch size={14} aria-hidden="true" />
        {payload.ref.slice('refs/heads/'.length)}
      </span>
      <time dateTime={time} title={new Date(time).toLocaleString()}>
        {ago(time)} <ArrowUpRight size={16} aria-hidden="true" />
      </time>
    </a>
  );
}

export default function GithubActivity() {
  const ref = useRef(null);
  const [calendar, setCalendar] = useState(null);
  const [push, setPush] = useState(null);
  const [repos, setRepos] = useState(null);
  const [filter, setFilter] = useState(null);
  const [failed, setFailed] = useState(false);

  // only ask GitHub once the visitor gets close
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        getCalendar().then(setCalendar, () => setCalendar(savedCalendar));
        getPush().then(setPush, () => setPush(null));
        loadRepos().then(setRepos, () => setFailed(true));
      },
      { rootMargin: '400px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const counts = {};
  for (const r of repos ?? []) if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  const languages = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, colors.length - 1);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const other = total - languages.reduce((sum, [, n]) => sum + n, 0);
  if (other) languages.push(['Other', other]);

  const subset = !filter
    ? repos
    : repos.filter(({ language }) =>
        filter === 'Other'
          ? language && !languages.some(([name]) => name === language)
          : language === filter,
      );

  return (
    <section id="github" className="section wrap" ref={ref}>
      <div className="section-top">
        <Heading>GitHub activity</Heading>
        <a
          className="gh-profile"
          href={profile.github}
          aria-label="Visit Shiv on GitHub"
          target="_blank"
          rel="noreferrer"
        >
          <Github />
          <span>@{profile.githubUser}</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="gh-card">
        {calendar ? (
          <ContributionCalendar calendar={calendar} snapshot={calendar === savedCalendar} />
        ) : (
          <p className="gh-pending">Loading contributions…</p>
        )}
        {push && <LatestPush push={push} />}
      </div>
      {!repos && (
        <p className="panel plain">
          {failed ? '' : 'Loading repositories… '}
          <a href={profile.github} target="_blank" rel="noreferrer">
            See all my work on GitHub
          </a>
        </p>
      )}
      {repos && (
        <>
          <h3 className="gh-repo-title">Recent repositories</h3>
          {total > 0 && (
            <div className="langs">
              <div className="lang-bar" aria-hidden="true">
                {languages.map(([name, n], i) => (
                  <span key={name} style={{ flexGrow: n, background: colors[i] }} />
                ))}
              </div>
              <ul aria-label="Repositories by main language">
                {languages.map(([name, n], i) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={filter === name}
                      onClick={() => setFilter(filter === name ? null : name)}
                    >
                      <i style={{ background: colors[i] }} aria-hidden="true" />
                      {name} {Math.round((n / total) * 100)}%
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {filter && (
            <button className="clear-filter" onClick={() => setFilter(null)}>
              Show all languages ×
            </button>
          )}
          <ul className="repos" aria-live="polite">
            {subset.slice(0, 6).map((r) => (
              <li key={r.name}>
                <a className="panel repo" href={r.url} target="_blank" rel="noreferrer">
                  <strong>
                    {r.name} <ArrowUpRight size={16} aria-hidden="true" />
                  </strong>
                  {r.about && <span>{r.about}</span>}
                  <small>
                    {r.language ? `${r.language}, updated ` : 'Updated '}
                    {ago(r.pushed)}
                  </small>
                </a>
              </li>
            ))}
          </ul>
          <a className="github-link" href={profile.github} target="_blank" rel="noreferrer">
            More on GitHub <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </>
      )}
    </section>
  );
}
