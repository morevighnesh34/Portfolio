import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'morevighnesh34';
const LC_USER = 'Vighnesh1234';
const CF_HANDLE = 'iLikeBiryani';
const OUT_PATH = path.resolve(process.cwd(), 'src/data/live-snapshot.json');

const prev = fs.existsSync(OUT_PATH)
  ? JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
  : {};

const ghHeaders = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'vmore-portfolio-sync',
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

async function fetchJson(url, options = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(12000), ...options });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

const LANG_COLORS = {
  Python: '#3b82f6',
  TypeScript: '#06b6d4',
  JavaScript: '#eab308',
  Java: '#f97316',
  Kotlin: '#a855f7',
  CSS: '#ec4899',
  HTML: '#ff6b4a',
  Rust: '#ff4f1f',
  PowerShell: '#64748b',
  'C++': '#38bdf8',
  C: '#94a3b8',
};

async function sync() {
  const next = {
    syncedAt: new Date().toISOString(),
    profile: prev.profile ?? {
      login: USERNAME,
      name: 'Vighnesh More',
      avatarUrl: 'https://avatars.githubusercontent.com/u/235725150?v=4',
      bio: '',
      location: 'Mumbai',
      publicRepos: 5,
      followers: 0,
    },
    repos: prev.repos ?? [],
    aggregateLanguages: prev.aggregateLanguages ?? [],
    contributions: prev.contributions ?? {
      total: 134,
      commits: 128,
      prs: 1,
      activeDays: 18,
      recentDays: [],
    },
    leetcode: prev.leetcode ?? null,
    codeforces: prev.codeforces ?? null,
  };

  // 1. GitHub profile + repos + per-repo languages
  try {
    const user = await fetchJson(`https://api.github.com/users/${USERNAME}`, {
      headers: ghHeaders,
    });
    next.profile = {
      login: user.login,
      name: user.name || 'Vighnesh More',
      avatarUrl: user.avatar_url,
      bio: user.bio || '',
      location: user.location || 'Mumbai',
      publicRepos: user.public_repos ?? 0,
      followers: user.followers ?? 0,
    };

    const rawRepos = await fetchJson(
      `https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=100`,
      { headers: ghHeaders }
    );

    const filtered = rawRepos
      .filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase())
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

    const langTotals = new Map();
    const enrichedRepos = [];

    for (const r of filtered) {
      let langMap = {};
      try {
        langMap = await fetchJson(
          `https://api.github.com/repos/${USERNAME}/${encodeURIComponent(r.name)}/languages`,
          { headers: ghHeaders }
        );
      } catch {
        langMap = {};
      }

      const repoLangs = Object.entries(langMap)
        .filter(([, bytes]) => bytes > 0)
        .map(([name, bytes]) => {
          langTotals.set(name, (langTotals.get(name) ?? 0) + bytes);
          return {
            name,
            bytes,
            color: LANG_COLORS[name] ?? '#8b877e',
          };
        })
        .sort((a, b) => b.bytes - a.bytes);

      enrichedRepos.push({
        name: r.name,
        description: r.description || '',
        url: r.html_url,
        homepage: r.homepage || '',
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        primaryLang: r.language || repoLangs[0]?.name || 'Other',
        topics: r.topics ?? [],
        pushedAt: r.pushed_at,
        createdAt: r.created_at,
        languages: repoLangs,
      });
    }

    next.repos = enrichedRepos;
    next.aggregateLanguages = [...langTotals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, bytes]) => ({
        name,
        bytes,
        color: LANG_COLORS[name] ?? '#8b877e',
      }));
    console.log(`Synced ${enrichedRepos.length} GitHub repos & avatar.`);
  } catch (err) {
    console.warn('GitHub REST sync skipped:', err.message);
  }

  // 2. GitHub Contributions Graph (works with GITHUB_TOKEN in Actions)
  if (process.env.GITHUB_TOKEN) {
    try {
      const gql = await fetchJson('https://api.github.com/graphql', {
        method: 'POST',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `query($login:String!) {
            user(login:$login) {
              contributionsCollection {
                totalCommitContributions
                totalPullRequestContributions
                contributionCalendar {
                  totalContributions
                  weeks { contributionDays { date contributionCount } }
                }
              }
            }
          }`,
          variables: { login: USERNAME },
        }),
      });
      const cc = gql?.data?.user?.contributionsCollection;
      if (cc) {
        const active = cc.contributionCalendar.weeks
          .flatMap((w) => w.contributionDays)
          .filter((d) => d.contributionCount > 0)
          .map((d) => ({ date: d.date, count: d.contributionCount }));
        next.contributions = {
          total: cc.contributionCalendar.totalContributions,
          commits: cc.totalCommitContributions,
          prs: cc.totalPullRequestContributions,
          activeDays: active.length,
          recentDays: active.slice(-18),
        };
        console.log(`Synced GitHub contributions: ${next.contributions.total}`);
      }
    } catch (err) {
      console.warn('GitHub GraphQL sync skipped:', err.message);
    }
  }

  // 3. Codeforces Public API
  try {
    const cf = await fetchJson(
      `https://codeforces.com/api/user.status?handle=${CF_HANDLE}&from=1&count=200`
    );
    if (cf.status === 'OK') {
      const unique = new Map();
      let wa = 0;
      for (const sub of cf.result) {
        if (sub.verdict === 'OK') {
          const id = `${sub.problem.contestId}${sub.problem.index}`;
          if (!unique.has(id)) {
            unique.set(id, {
              id,
              contestId: sub.problem.contestId,
              index: sub.problem.index,
              name: sub.problem.name,
              rating: sub.problem.rating ?? 800,
              tags: sub.problem.tags ?? [],
              lang: (sub.programmingLanguage || 'C++20').split(' ')[0],
            });
          }
        } else if (sub.verdict === 'WRONG_ANSWER') {
          wa++;
        }
      }
      next.codeforces = {
        handle: CF_HANDLE,
        accepted: unique.size,
        totalSubmissions: cf.result.length,
        wrongAnswers: wa,
        problems: [...unique.values()].slice(0, 40),
      };
      console.log(`Synced Codeforces: ${unique.size}/${cf.result.length} AC`);
    }
  } catch (err) {
    console.warn('Codeforces sync skipped:', err.message);
  }

  // 4. LeetCode Public GraphQL (best-effort)
  try {
    const lc = await fetchJson('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
      body: JSON.stringify({
        query: `query($u:String!) {
          matchedUser(username:$u) {
            submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
            userCalendar { streak totalActiveDays submissionCalendar }
          }
          recentAcSubmissionList(username:$u, limit: 6) { title titleSlug timestamp }
        }`,
        variables: { u: LC_USER },
      }),
    });
    const m = lc?.data?.matchedUser;
    if (m) {
      const stats = Object.fromEntries(
        m.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty, x])
      );
      const calObj = JSON.parse(m.userCalendar.submissionCalendar || '{}');
      const calendar = Object.entries(calObj)
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([ts, count]) => ({
          date: new Date(Number(ts) * 1000).toISOString().slice(0, 10),
          count: Number(count),
        }));
      next.leetcode = {
        streak: m.userCalendar.streak,
        totalActiveDays: m.userCalendar.totalActiveDays,
        all: stats.All?.count ?? 0,
        acSubmissions: stats.All?.submissions ?? 0,
        easy: stats.Easy?.count ?? 0,
        easySub: stats.Easy?.submissions ?? 0,
        medium: stats.Medium?.count ?? 0,
        mediumSub: stats.Medium?.submissions ?? 0,
        hard: stats.Hard?.count ?? 0,
        hardSub: stats.Hard?.submissions ?? 0,
        calendar,
        recentAc: (lc.data.recentAcSubmissionList ?? []).map((x) => ({
          title: x.title,
          slug: x.titleSlug,
          date: new Date(Number(x.timestamp) * 1000).toISOString().slice(0, 10),
        })),
      };
      console.log(`Synced LeetCode: ${next.leetcode.all} solved`);
    }
  } catch (err) {
    console.warn('LeetCode sync skipped:', err.message);
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${OUT_PATH}`);
}

sync();
