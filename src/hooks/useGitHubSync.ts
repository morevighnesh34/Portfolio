import { useEffect, useState } from 'react';
import snapshot from '../data/live-snapshot.json';

export interface LiveRepo {
  name: string;
  description: string;
  url: string;
  homepage: string;
  stars: number;
  forks: number;
  primaryLang: string;
  topics: string[];
  pushedAt: string;
  createdAt: string;
  languages: Array<{ name: string; bytes: number; color: string }>;
}

export interface GitHubSyncData {
  status: 'snapshot' | 'syncing' | 'live' | 'fallback';
  syncedAt: string;
  avatarUrl: string;
  publicRepos: number;
  bio: string;
  repos: LiveRepo[];
  totalStars: number;
}

const CACHE_KEY = 'vmore-gh-live-v1';
const CACHE_TTL_MS = 10 * 60 * 1000;
const USERNAME = 'morevighnesh34';

function buildInitial(): GitHubSyncData {
  const repos = (snapshot.repos as LiveRepo[]) ?? [];
  return {
    status: 'snapshot',
    syncedAt: snapshot.syncedAt ?? new Date().toISOString(),
    avatarUrl:
      snapshot.profile?.avatarUrl || 'https://avatars.githubusercontent.com/u/235725150?v=4',
    publicRepos: snapshot.profile?.publicRepos ?? repos.length,
    bio: snapshot.profile?.bio ?? '',
    repos,
    totalStars: repos.reduce((sum, r) => sum + (r.stars || 0), 0),
  };
}

export function useGitHubSync(): GitHubSyncData {
  const [data, setData] = useState<GitHubSyncData>(() => buildInitial());

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const cachedRaw = window.sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as { ts: number; payload: GitHubSyncData };
          if (Date.now() - cached.ts < CACHE_TTL_MS) {
            if (!cancelled) setData(cached.payload);
            return;
          }
        }
      } catch {
        // Ignore sessionStorage errors
      }

      if (!cancelled) {
        setData((prev) => ({ ...prev, status: 'syncing' }));
      }

      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${USERNAME}`),
          fetch(`https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=30`),
        ]);
        if (!userRes.ok || !reposRes.ok) throw new Error('GitHub rate limit or network error');

        const user = (await userRes.json()) as {
          avatar_url: string;
          public_repos: number;
          bio: string | null;
        };
        const rawRepos = (await reposRes.json()) as Array<{
          name: string;
          description: string | null;
          html_url: string;
          homepage: string | null;
          stargazers_count: number;
          forks_count: number;
          language: string | null;
          topics?: string[];
          pushed_at: string;
          created_at: string;
          fork: boolean;
        }>;

        const prevLangMap = new Map(
          ((snapshot.repos as LiveRepo[]) ?? []).map((r) => [r.name.toLowerCase(), r.languages])
        );

        const repos: LiveRepo[] = rawRepos
          .filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase())
          .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
          .map((r) => ({
            name: r.name,
            description: r.description ?? '',
            url: r.html_url,
            homepage: r.homepage ?? '',
            stars: r.stargazers_count ?? 0,
            forks: r.forks_count ?? 0,
            primaryLang: r.language ?? 'Other',
            topics: r.topics ?? [],
            pushedAt: r.pushed_at,
            createdAt: r.created_at,
            languages: prevLangMap.get(r.name.toLowerCase()) ?? [],
          }));

        const next: GitHubSyncData = {
          status: 'live',
          syncedAt: new Date().toISOString(),
          avatarUrl: user.avatar_url || buildInitial().avatarUrl,
          publicRepos: user.public_repos ?? repos.length,
          bio: user.bio ?? '',
          repos,
          totalStars: repos.reduce((sum, r) => sum + r.stars, 0),
        };

        try {
          window.sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), payload: next })
          );
        } catch {
          // Ignore quota errors
        }

        if (!cancelled) setData(next);
      } catch {
        if (!cancelled) setData((prev) => ({ ...prev, status: 'fallback' }));
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return data;
}
