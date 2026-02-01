import type { Post } from '../types';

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

const scorePost = (post: Post, query: string, tokens: string[]) => {
  const title = post.title || '';
  const tag = (post.tag || '').replace(/^#/, '');
  const content = post.content ? post.content.slice(0, 1600) : '';
  const authorName = post.user?.name || '';
  const authorHandle = (post.user?.handle || '').replace(/^@/, '');
  let score = 0;

  score += scoreTextMatch(title, query, tokens) * 6;
  score += scoreTextMatch(tag, query, tokens) * 5;
  score += scoreTextMatch(authorName, query, tokens) * 3;
  score += scoreTextMatch(authorHandle, query, tokens) * 3;
  score += scoreTextMatch(content, query, tokens) * 2;

  return score;
};

const rankPostResults = (posts: Post[], query: string): Post[] => {
  const normalizedQuery = normalizeValue(query);
  if (!normalizedQuery) {
    return posts;
  }

  const queryValue = normalizedQuery.replace(/^[@#]/, '');
  const tokens = splitTokens(queryValue);

  const ranked = posts.map((post, index) => ({
    post,
    score: scorePost(post, queryValue, tokens),
    createdAtMs: getCreatedAtMs(post.createdAt),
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

  return filtered.map((entry) => entry.post);
};

export { rankPostResults };
