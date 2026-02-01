import type { Locale, Translate } from '../i18n';
import type { Comment, Notification, Post } from '../types';
import { listComments, listLikes, listPosts, type NocoLike } from '../nocodb';
import { mapCommentRecord, mapPostRecord } from '../utils/recordMappers';
import { formatTimestamp } from '../utils/date';

const POST_FIELDS = [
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

const truncateText = (value: string, maxLength = 80) => {
  if (!value) {
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  return `${trimmed.slice(0, maxLength).trim()}...`;
};

const buildNotificationUser = (username?: string, userId?: string, fallbackName?: string) => {
  const safeUsername = username?.trim() || fallbackName || 'someone';
  const seed = userId || safeUsername;
  return {
    name: safeUsername,
    handle: `@${safeUsername}`,
    avatarUrl: `https://picsum.photos/seed/${seed}/50/50`
  };
};

const resolveLikeDate = (like: NocoLike) => {
  const dateRaw = like.liked_date ? String(like.liked_date).trim() : '';
  const timeRaw = like.liked_time ? String(like.liked_time).trim() : '';
  let candidate = '';

  if (dateRaw.includes('T')) {
    candidate = dateRaw;
  } else if (timeRaw.includes('T')) {
    candidate = timeRaw;
  } else if (dateRaw) {
    candidate = timeRaw ? `${dateRaw}T${timeRaw}` : dateRaw;
  } else if (timeRaw) {
    candidate = timeRaw;
  }

  if (!candidate) {
    return null;
  }

  const date = new Date(candidate);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

const isSelfActor = (
  userId: string | undefined,
  username: string | undefined,
  selfUserId: string,
  selfUsername: string,
  selfFullName: string
) => {
  if (userId && selfUserId && userId === selfUserId) {
    return true;
  }

  const normalized = username?.trim().toLowerCase() ?? '';
  if (normalized && selfUsername && normalized === selfUsername) {
    return true;
  }

  if (normalized && selfFullName && normalized === selfFullName) {
    return true;
  }

  return false;
};

const loadAllPostsByAuthor = async ({
  authorId,
  viewerId,
  locale,
  t,
  verifiedUserIds
}: {
  authorId: string;
  viewerId?: string;
  locale: Locale;
  t: Translate;
  verifiedUserIds?: Set<string>;
}): Promise<Post[]> => {
  const all: Post[] = [];
  let offset = 0;

  while (true) {
    const batch = await listPosts({
      viewerId,
      authorId,
      limit: 50,
      offset,
      fields: POST_FIELDS
    });
    if (batch.length === 0) {
      break;
    }

    const mapped = batch.map((record) => mapPostRecord(record, locale, t, verifiedUserIds));
    all.push(...mapped);
    offset += batch.length;

    if (batch.length < 50) {
      break;
    }
  }

  return all;
};

export const loadNotifications = async ({
  currentUserId,
  currentUsername,
  currentFullName,
  locale,
  t,
  verifiedUserIds
}: {
  currentUserId: string;
  currentUsername: string;
  currentFullName: string;
  locale: Locale;
  t: Translate;
  verifiedUserIds?: Set<string>;
}): Promise<Notification[]> => {
  const safeUserId = String(currentUserId || '').trim();
  if (!safeUserId) {
    return [];
  }

  const normalizedUsername = currentUsername.trim().toLowerCase();
  const normalizedFullName = currentFullName.trim().toLowerCase();

  const myPosts = await loadAllPostsByAuthor({
    authorId: safeUserId,
    viewerId: safeUserId,
    locale,
    t,
    verifiedUserIds
  });
  const postIds = myPosts.map((post) => post.id).filter(Boolean);
  if (postIds.length === 0) {
    return [];
  }

  const postsById = new Map<string, Post>(myPosts.map((post) => [post.id, post]));

  const [commentRecords, likeRecords] = await Promise.all([
    listComments({ postIds, limit: 1000, offset: 0 }),
    listLikes({ postIds, limit: 1000, offset: 0 })
  ]);

  const commentsByPostId: Record<string, Comment[]> = {};
  commentRecords.forEach((record) => {
    const postId = record.post_id ? String(record.post_id).trim() : '';
    if (!postId) {
      return;
    }
    const mapped = mapCommentRecord(record, t('userAnonymous'), verifiedUserIds);
    if (!commentsByPostId[postId]) {
      commentsByPostId[postId] = [];
    }
    commentsByPostId[postId].push(mapped);
  });

  const items: Array<{ ts: number; item: Notification }> = [];

  Object.entries(commentsByPostId).forEach(([postId, commentList]) => {
    const postTitle = postsById.get(postId)?.title || 'your post';
    commentList.forEach((comment) => {
      if (isSelfActor(comment.userId, comment.username, safeUserId, normalizedUsername, normalizedFullName)) {
        return;
      }

      const snippet = truncateText(comment.text, 80);
      const message = snippet
        ? t('notificationCommentWithSnippet', { title: postTitle, snippet })
        : t('notificationCommentNoSnippet', { title: postTitle });
      const createdAt = new Date(comment.createdAt);
      const ts = Number.isNaN(createdAt.getTime()) ? 0 : createdAt.getTime();

      items.push({
        ts,
        item: {
          id: `comment-${comment.id}`,
          type: 'comment',
          user: buildNotificationUser(comment.username, comment.userId, t('userSomeone')),
          message,
          timestamp: formatTimestamp(comment.createdAt, locale, t),
          read: false
        }
      });
    });
  });

  likeRecords.forEach((like) => {
    const postId = like.post_id ? String(like.post_id).trim() : '';
    if (!postId) {
      return;
    }
    if (isSelfActor(like.user_id, like.username, safeUserId, normalizedUsername, normalizedFullName)) {
      return;
    }

    const postTitle = postsById.get(postId)?.title || 'your post';
    const likeDate = resolveLikeDate(like);
    const ts = likeDate ? likeDate.getTime() : 0;

    items.push({
      ts,
      item: {
        id: `like-${like.Id ?? like.or ?? `${postId}-${like.username ?? 'user'}`}`,
        type: 'like',
        user: buildNotificationUser(like.username, like.user_id, t('userSomeone')),
        message: t('notificationLikedPost', { title: postTitle }),
        timestamp: formatTimestamp(likeDate ? likeDate.toISOString() : undefined, locale, t),
        read: false
      }
    });
  });

  return items.sort((a, b) => b.ts - a.ts).map((entry) => entry.item);
};
