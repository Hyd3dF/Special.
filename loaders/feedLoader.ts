import type { Locale, Translate } from '../i18n';
import type { Post } from '../types';
import { listCommentCounts, listLikeSummaries, listPostMedia, listPosts, listRepostCounts } from '../nocodb';
import { mapPostRecord, type LikeState } from '../utils/recordMappers';

const FEED_PAGE_SIZE = 50;
const FEED_FIELDS = [
  'Id',
  'or',
  'user_id',
  'username',
  'content',
  'category_slug',
  'created_or',
  'updated_or',
  'is_private'
];

type FeedBatchResult = {
  posts: Post[];
  nextOffset: number;
  hasMore: boolean;
  likesByPostId: Record<string, LikeState>;
  commentCountsByPostId: Record<string, number>;
  repostCountsByPostId: Record<string, number>;
};

type FeedBatchOptions = {
  viewerId?: string;
  offset: number;
  locale: Locale;
  t: Translate;
  verifiedUserIds?: Set<string>;
  includeRepostCounts?: boolean;
};

const buildLikeStateFromSummary = (
  postIds: string[],
  summary: { counts: Record<string, number>; likedPostIds: string[]; viewerLikeIds?: Record<string, string> }
): Record<string, LikeState> => {
  const likesByPostId: Record<string, LikeState> = {};
  const likedSet = new Set(summary.likedPostIds || []);

  postIds.forEach((postId) => {
    likesByPostId[postId] = {
      count: summary.counts?.[postId] ?? 0,
      liked: likedSet.has(postId),
      likeId: summary.viewerLikeIds?.[postId] || undefined
    };
  });

  return likesByPostId;
};

export const loadFeedBatch = async ({
  viewerId,
  offset,
  locale,
  t,
  verifiedUserIds,
  includeRepostCounts = false
}: FeedBatchOptions): Promise<FeedBatchResult> => {
  const records = await listPosts({
    viewerId,
    limit: FEED_PAGE_SIZE,
    offset,
    fields: FEED_FIELDS
  });

  const posts = records.map((record) => mapPostRecord(record, locale, t, verifiedUserIds));
  const postIds = posts.map((post) => post.id).filter(Boolean);
  const mediaKeys = new Set(postIds);
  posts.forEach((post) => {
    if (post.recordId && post.recordId !== post.id) {
      mediaKeys.add(post.recordId);
    }
  });
  const mediaIds = Array.from(mediaKeys);

  if (postIds.length === 0) {
    return {
      posts: [],
      nextOffset: offset,
      hasMore: false,
      likesByPostId: {},
      commentCountsByPostId: {},
      repostCountsByPostId: {}
    };
  }

  const [likeSummary, commentCounts, repostCounts, mediaByPostId] = await Promise.all([
    listLikeSummaries(postIds, viewerId),
    listCommentCounts(postIds),
    includeRepostCounts ? listRepostCounts(postIds) : Promise.resolve({} as Record<string, number>),
    listPostMedia(mediaIds)
  ]);

  const postsWithMedia = posts.map((post) => {
    const media = mediaByPostId[post.id] || (post.recordId ? mediaByPostId[post.recordId] : undefined);
    if (!media || media.length === 0) {
      return post;
    }
    return { ...post, media };
  });

  return {
    posts: postsWithMedia,
    nextOffset: offset + posts.length,
    hasMore: records.length === FEED_PAGE_SIZE,
    likesByPostId: buildLikeStateFromSummary(postIds, likeSummary),
    commentCountsByPostId: commentCounts,
    repostCountsByPostId: repostCounts
  };
};

export { FEED_PAGE_SIZE };
