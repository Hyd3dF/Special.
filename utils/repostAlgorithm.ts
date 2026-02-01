import type { Post, RepostHighlight } from '../types';
import type { NocoFollow } from '../nocodb';
import { calculateLikeScore } from './likeScore';
import { calculateCommentScore } from './commentScore';
import { parseTimestamp } from './date';

const DEFAULT_HIGHLIGHT_WINDOW_MS = 24 * 60 * 60 * 1000;
const PREMIUM_REPOST_BOOST = 0.05;

type RepostScore = {
  postId: string;
  score: number;
  latestHighlightAt: number;
  reposterIds: string[];
  reposterNames: string[];
};

type RepostRankingOptions = {
  now?: number;
  targetUserId?: string;
  targetUsername?: string;
  highlights: RepostHighlight[];
  followRecords?: NocoFollow[];
  getLikeCount?: (post: Post) => number;
  getCommentCount?: (post: Post) => number;
  highlightWindowMs?: number;
};

type ApplyRepostRankingOptions = {
  maxHighlights?: number;
};

const normalizeValue = (value: unknown) => String(value || '').trim();
const normalizeLower = (value: unknown) => normalizeValue(value).toLowerCase();
const pad2 = (value: number) => String(value).padStart(2, '0');

const getDayKey = (value: Date | number | string) => {
  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'number') {
    date = new Date(value);
  } else if (typeof value === 'string') {
    date = parseTimestamp(value) || new Date(value);
  }

  if (!date || Number.isNaN(date.getTime())) {
    return '';
  }

  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const resolveHighlightTimestamp = (record: RepostHighlight, fallbackNow: number) => {
  const candidate = record.createdAt ? parseTimestamp(record.createdAt) : null;
  return candidate ? candidate.getTime() : fallbackNow;
};

const buildFollowerCounts = (followRecords: NocoFollow[] = []) => {
  const counts = new Map<string, number>();
  followRecords.forEach((record) => {
    const followingId = normalizeValue(record.following_id);
    if (!followingId) {
      return;
    }
    counts.set(followingId, (counts.get(followingId) || 0) + 1);
  });
  return counts;
};

const buildMutualFollowerSet = (
  followRecords: NocoFollow[] = [],
  targetUserId?: string,
  targetUsername?: string
) => {
  const set = new Set<string>();
  if (!followRecords.length) {
    return set;
  }

  const normalizedTargetId = normalizeValue(targetUserId);
  const normalizedTargetUsername = normalizeLower(targetUsername);

  followRecords.forEach((record) => {
    const followingId = normalizeValue(record.following_id);
    const followingName = normalizeLower(record.following_username);
    const matchesTarget =
      (normalizedTargetId && followingId === normalizedTargetId)
      || (normalizedTargetUsername && followingName === normalizedTargetUsername);
    if (!matchesTarget) {
      return;
    }

    const followerId = normalizeValue(record.follower_id);
    if (followerId) {
      set.add(followerId);
    }
    const followerName = normalizeLower(record.follower_username);
    if (followerName) {
      set.add(`name:${followerName}`);
    }
  });

  return set;
};

const isHighlightForTarget = (record: RepostHighlight, targetUserId?: string, targetUsername?: string) => {
  const normalizedTargetId = normalizeValue(targetUserId);
  const normalizedTargetUsername = normalizeLower(targetUsername);

  if (normalizedTargetId) {
    const recordTargetId = normalizeValue(record.targetUserId);
    if (recordTargetId && recordTargetId === normalizedTargetId) {
      return true;
    }
  }

  if (normalizedTargetUsername) {
    const recordTargetName = normalizeLower(record.targetUsername);
    if (recordTargetName && recordTargetName === normalizedTargetUsername) {
      return true;
    }
  }

  return false;
};

const rankRepostHighlights = (posts: Post[], options: RepostRankingOptions) => {
  const now = options.now ?? Date.now();
  const highlightWindowMs = options.highlightWindowMs ?? DEFAULT_HIGHLIGHT_WINDOW_MS;
  const targetUserId = options.targetUserId;
  const targetUsername = options.targetUsername;
  const getLikeCount = options.getLikeCount ?? ((post) => post.likes ?? 0);
  const getCommentCount = options.getCommentCount ?? ((post) => post.commentsCount ?? post.comments ?? 0);

  const todayKey = getDayKey(now);
  const postMap = new Map(posts.map((post) => [post.id, post]));
  const followerCounts = buildFollowerCounts(options.followRecords);
  const mutualFollowerSet = buildMutualFollowerSet(options.followRecords, targetUserId, targetUsername);
  const highlightMap = new Map<string, { latestAt: number; reposterIds: Set<string>; reposterNames: Set<string> }>();

  options.highlights.forEach((record) => {
    if ((targetUserId || targetUsername) && !isHighlightForTarget(record, targetUserId, targetUsername)) {
      return;
    }

    const recordDay = record.highlightDay ? record.highlightDay.trim() : '';
    const resolvedDay = recordDay || (record.createdAt ? getDayKey(record.createdAt) : todayKey);
    if (todayKey && resolvedDay && resolvedDay !== todayKey) {
      return;
    }

    const timestamp = resolveHighlightTimestamp(record, now);
    if (highlightWindowMs > 0 && now - timestamp > highlightWindowMs) {
      return;
    }

    const postId = normalizeValue(record.postId);
    if (!postId || !postMap.has(postId)) {
      return;
    }

    const entry = highlightMap.get(postId) || {
      latestAt: timestamp,
      reposterIds: new Set<string>(),
      reposterNames: new Set<string>()
    };

    entry.latestAt = Math.max(entry.latestAt, timestamp);

    const reposterId = normalizeValue(record.reposterId);
    if (reposterId) {
      entry.reposterIds.add(reposterId);
    }

    const reposterName = normalizeValue(record.reposterUsername);
    if (reposterName) {
      entry.reposterNames.add(reposterName);
    }

    highlightMap.set(postId, entry);
  });

  const scores: RepostScore[] = [];

  highlightMap.forEach((entry, postId) => {
    const post = postMap.get(postId);
    if (!post) {
      return;
    }

    const ageMs = Math.max(0, now - entry.latestAt);
    const ageHours = ageMs / (60 * 60 * 1000);
    const recencyScore = Math.exp(-ageHours / 10);

    const likeScore = calculateLikeScore(getLikeCount(post));
    const commentScore = calculateCommentScore(getCommentCount(post));
    const engagementRaw = likeScore * 1.2 + commentScore * 1.6;
    const engagementScore = 1 - Math.exp(-engagementRaw / 4);

    let affinityScore = 0.5;
    let followerBoost = 0;

    entry.reposterIds.forEach((reposterId) => {
      if (!reposterId) {
        return;
      }

      const followers = followerCounts.get(reposterId) ?? 0;
      const reach = Math.min(1, Math.log10(followers + 1) / 3);
      followerBoost = Math.max(followerBoost, reach);

      let mutual = mutualFollowerSet.has(reposterId);
      if (!mutual && entry.reposterNames.size > 0) {
        entry.reposterNames.forEach((name) => {
          if (mutualFollowerSet.has(`name:${normalizeLower(name)}`)) {
            mutual = true;
          }
        });
      }

      const affinity = mutual ? 1 : 0.55;
      affinityScore = Math.max(affinityScore, affinity);
    });

    const reposterCountBoost = Math.min(0.15, Math.max(0, entry.reposterIds.size - 1) * 0.05);

    // Weighted score blends recency, engagement, relationship, and reach.
    const score =
      recencyScore * 0.45
      + engagementScore * 0.3
      + affinityScore * 0.15
      + followerBoost * 0.1
      + reposterCountBoost
      + (post.isPremium ? PREMIUM_REPOST_BOOST : 0);

    scores.push({
      postId,
      score,
      latestHighlightAt: entry.latestAt,
      reposterIds: Array.from(entry.reposterIds),
      reposterNames: Array.from(entry.reposterNames)
    });
  });

  scores.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return b.latestHighlightAt - a.latestHighlightAt;
  });

  return scores;
};

const applyRepostRanking = (posts: Post[], scores: RepostScore[], options: ApplyRepostRankingOptions = {}) => {
  const maxHighlights = options.maxHighlights ?? scores.length;
  const prioritized = scores.slice(0, Math.max(0, maxHighlights));
  const prioritizedIds = new Set<string>(prioritized.map((score) => score.postId));
  const highlightIds = new Set<string>(scores.map((score) => score.postId));
  const postById = new Map<string, Post>(posts.map((post) => [post.id, post]));
  const highlightMeta: Record<string, RepostScore> = {};

  scores.forEach((score) => {
    highlightMeta[score.postId] = score;
  });

  const highlightPosts = prioritized
    .map((score) => postById.get(score.postId) || null)
    .filter(Boolean) as Post[];

  const remaining = posts.filter((post) => !prioritizedIds.has(post.id));

  return {
    orderedPosts: [...highlightPosts, ...remaining],
    highlightIds,
    highlightMeta
  };
};

export {
  getDayKey,
  rankRepostHighlights,
  applyRepostRanking,
  type RepostScore
};
