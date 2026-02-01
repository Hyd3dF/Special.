import type { Post } from '../types';
import { calculateLikeScore } from './likeScore';
import { calculateCommentScore } from './commentScore';
import { parseTimestamp } from './date';

const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const PREMIUM_VISIBILITY_MULTIPLIER = 4;

type ExploreScore = {
  post: Post;
  score: number;
  engagementScore: number;
  createdAtMs: number;
};

type ExploreRankingOptions = {
  now?: number;
  maxAgeMs?: number;
  getLikeCount?: (post: Post) => number;
  getCommentCount?: (post: Post) => number;
  isPremiumPost?: (post: Post) => boolean;
};

type ExploreHighlightOptions = {
  maxCount?: number;
};

const getPostCreatedAtMs = (post: Post) => {
  const candidates = [post.createdAt, post.timestamp];

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    const date = parseTimestamp(candidate);
    if (date) {
      return date.getTime();
    }
  }

  return 0;
};

const rankExplorePosts = (posts: Post[], options: ExploreRankingOptions = {}) => {
  const now = options.now ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
  const getLikeCount = options.getLikeCount ?? ((post) => post.likes ?? 0);
  const getCommentCount = options.getCommentCount ?? ((post) => post.commentsCount ?? post.comments ?? 0);
  const isPremiumPost = options.isPremiumPost ?? ((post) => Boolean(post.isPremium));

  const scored: ExploreScore[] = [];

  posts.forEach((post) => {
    const createdAtMs = getPostCreatedAtMs(post);
    if (!createdAtMs) {
      return;
    }

    const ageMs = Math.max(0, now - createdAtMs);
    if (ageMs > maxAgeMs) {
      return;
    }

    const likeScore = calculateLikeScore(getLikeCount(post));
    const commentScore = calculateCommentScore(getCommentCount(post));
    const engagementScore = likeScore + commentScore;
    const timeFactor = Math.max(0, 1 - ageMs / maxAgeMs);
    const premiumMultiplier = isPremiumPost(post) ? PREMIUM_VISIBILITY_MULTIPLIER : 1;
    const score = (engagementScore * (1 + timeFactor) + timeFactor) * premiumMultiplier;

    scored.push({ post, score, engagementScore, createdAtMs });
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.engagementScore !== a.engagementScore) {
      return b.engagementScore - a.engagementScore;
    }
    return b.createdAtMs - a.createdAtMs;
  });

  return scored;
};

const getExploreHighlightIds = (scores: ExploreScore[], options: ExploreHighlightOptions = {}) => {
  const maxCount = options.maxCount ?? 5;
  if (maxCount <= 0) {
    return new Set<string>();
  }

  const sorted = [...scores]
    .filter((entry) => entry.engagementScore > 0)
    .sort((a, b) => {
      if (b.engagementScore !== a.engagementScore) {
        return b.engagementScore - a.engagementScore;
      }
      return b.createdAtMs - a.createdAtMs;
    })
    .slice(0, maxCount);

  return new Set(sorted.map((entry) => entry.post.id));
};

export { rankExplorePosts, getExploreHighlightIds, type ExploreScore };
