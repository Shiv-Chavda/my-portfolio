import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Heading from '../components/Heading';
import { profile } from '../data/content';

const CACHE = 'gh-repos';
const colors = ['#1bb6bd', '#ff3957', '#ffbd35', '#9474ed', '#42bf83', '#fb8338', '#939299'];

const ago = (date) => {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date)) / 864e5));
  const f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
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

export default function GithubActivity() {
  const ref = useRef(null);
  const [repos, setRepos] = useState(null);
  const [filter, setFilter] = useState(null);
  const [failed, setFailed] = useState(false);

  // only ask GitHub once the visitor gets close
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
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
      <Heading>Latest on GitHub</Heading>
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
