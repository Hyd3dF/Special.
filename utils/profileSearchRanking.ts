import type { ProfileResult } from '../types';

const normalizeValue = (value: string) => value.toLowerCase().trim();

const splitTokens = (value: string) => normalizeValue(value).split(/\s+/).filter(Boolean);

const scoreTextMatch = (value: string, query: string, tokens: string[]) => {
  const normalizedValue = normalizeValue(value);
  const normalizedQuery = normalizeValue(query);
  if (!normalizedValue || !normalizedQuery) {
    return 0;
  }

  if (normalizedValue === normalizedQuery) {
    return 120;
  }
  if (normalizedValue.startsWith(normalizedQuery)) {
    return 80;
  }
  if (normalizedValue.includes(normalizedQuery)) {
    return 60;
  }

  let score = 0;
  tokens.forEach((token) => {
    if (!token) {
      return;
    }
    if (normalizedValue === token) {
      score += 40;
      return;
    }
    if (normalizedValue.startsWith(token)) {
      score += 25;
      return;
    }
    if (normalizedValue.includes(token)) {
      score += 10;
    }
  });

  return score;
};

const getCreatedAtMs = (value?: string) => {
  if (!value) {
    return 0;
  }
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const scoreProfile = (profile: ProfileResult, query: string, tokens: string[]) => {
  const username = profile.username || '';
  const fullName = profile.fullName || '';
  const email = profile.email || '';
  let score = 0;

  score += scoreTextMatch(username, query, tokens) * 6;
  score += scoreTextMatch(fullName, query, tokens) * 4;
  score += scoreTextMatch(email, query, tokens) * 2;

  return score;
};

const rankProfileResults = (profiles: ProfileResult[], query: string): ProfileResult[] => {
  const normalizedQuery = normalizeValue(query);
  if (!normalizedQuery) {
    return profiles;
  }

  const queryValue = normalizedQuery.startsWith('@') ? normalizedQuery.slice(1) : normalizedQuery;
  const tokens = splitTokens(queryValue);

  const ranked = profiles.map((profile, index) => ({
    profile,
    score: scoreProfile(profile, queryValue, tokens),
    createdAtMs: getCreatedAtMs(profile.createdAt),
    index
  }));

  const filtered = ranked.filter((entry) => entry.score > 0);
  if (filtered.length === 0) {
    return [];
  }

  filtered.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.createdAtMs !== a.createdAtMs) {
      return b.createdAtMs - a.createdAtMs;
    }
    return a.index - b.index;
  });

  return filtered.map((entry) => entry.profile);
};

export { rankProfileResults };
