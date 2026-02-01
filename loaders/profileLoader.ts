import type { Locale, Translate } from '../i18n';
import type { Post } from '../types';
import { listCommentCounts, listLikeSummaries, listPostMedia, listPosts, listRepostCounts } from '../nocodb';
import { mapPostRecord, type LikeState } from '../utils/recordMappers';

const PROFILE_PAGE_SIZE = 50;
const PROFILE_FIELDS = [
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

type ProfileBatchResult = {
  posts: Post[];
  nextOffset: number;
  hasMore: boolean;
  likesByPostId: Record<string, LikeState>;
  commentCountsByPostId: Record<string, number>;
  repostCountsByPostId: Record<string, number>;
};

type ProfileBatchOptions = {
  viewerId?: string;
  authorId: string;
  offset: number;
  locale: Locale;
  t: Translate;
  verifiedUserIds?: Set<string>;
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

export const loadProfileBatch = async ({
  viewerId,
  authorId,
  offset,
  locale,
  t,
  verifiedUserIds
}: ProfileBatchOptions): Promise<ProfileBatchResult> => {
  const records = await listPosts({
    viewerId,
    authorId,
    limit: PROFILE_PAGE_SIZE,
    offset,
    fields: PROFILE_FIELDS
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
    listRepostCounts(postIds),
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
    hasMore: records.length === PROFILE_PAGE_SIZE,
    likesByPostId: buildLikeStateFromSummary(postIds, likeSummary),
    commentCountsByPostId: commentCounts,
    repostCountsByPostId: repostCounts
  };
};

export { PROFILE_PAGE_SIZE };
