import type { Post, Comment } from '../types';
import type { Locale, Translate } from '../i18n';
import type { NocoPost, NocoComment, NocoLike, NocoUser } from '../nocodb';
import { parseStoredPostContent } from './postContent';
import { formatTimestamp, parseTimestamp } from './date';

const normalizeString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const parseBoolean = (value: unknown) => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value > 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  return false;
};

const pickFirstString = (values: unknown[]) => {
  for (const value of values) {
    const normalized = normalizeString(value);
    if (normalized) {
      return normalized;
    }
  }
  return '';
};

const isDateOnly = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTimeOnly = (value: string) => /^\d{1,2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?$/.test(value);
const extractDatePart = (value: string) => {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] || '';
};
const extractTimePart = (value: string) => {
  const match = value.match(/(\d{1,2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?)/);
  return match?.[1] || '';
};
const hasTime = (value: string) => Boolean(extractTimePart(value));
const isMidnightTime = (value: string) => {
  const time = extractTimePart(value);
  return Boolean(time) && /^0{1,2}:00(?::00(?:\.0{1,3})?)?$/.test(time);
};
const pad2 = (value: number) => String(value).padStart(2, '0');
const toLocalTimeString = (value: string) => {
  if (!value) {
    return '';
  }

  const parsed = parseTimestamp(value);
  if (!parsed) {
    return extractTimePart(value);
  }

  const hours = pad2(parsed.getHours());
  const minutes = pad2(parsed.getMinutes());
  const seconds = pad2(parsed.getSeconds());
  return `${hours}:${minutes}:${seconds}`;
};

const buildPostCreatedAt = (record: NocoPost) => {
  const recordAny = record as Record<string, unknown>;
  const dateCandidate = pickFirstString([
    record.created_or,
    recordAny.created_at,
    recordAny.createdAt,
    recordAny.created_date,
    recordAny.createdDate,
    recordAny.post_date,
    recordAny.postDate,
    recordAny.date
  ]);
  const timeCandidate = pickFirstString([
    recordAny.created_time,
    recordAny.createdTime,
    recordAny.post_time,
    recordAny.postTime,
    recordAny.time
  ]);
  const timeFromKeys = timeCandidate
    || pickFirstString(
      Object.entries(recordAny)
        .filter(([key, value]) => typeof value === 'string' && /(time|saat|hour)/i.test(key))
        .map(([, value]) => value)
    );
  const timeFromValues = timeFromKeys
    || pickFirstString(
      Object.values(recordAny)
        .filter((value) => typeof value === 'string' && isTimeOnly(value.trim()))
    );
  const fallbackCandidate = pickFirstString([
    record.updated_or,
    recordAny.updated_at,
    recordAny.updatedAt,
    recordAny.updated_date,
    recordAny.updatedDate
  ]);

  let resolved = dateCandidate || fallbackCandidate;

  if (resolved) {
    const datePart = extractDatePart(resolved);
    const fallbackTime = toLocalTimeString(fallbackCandidate);
    const timeOnly = extractTimePart(timeFromValues)
      || (fallbackTime && isTimeOnly(fallbackTime) ? fallbackTime : '');
    const shouldCombine = datePart && timeOnly && (isDateOnly(resolved) || isMidnightTime(resolved));
    if (shouldCombine && isTimeOnly(timeOnly)) {
      resolved = `${datePart}T${timeOnly}`;
    }
  }

  return resolved || undefined;
};

const mapPostRecord = (
  record: NocoPost,
  locale: Locale,
  t: Translate,
  verifiedUserIds?: Set<string>
): Post => {
  const { tag, title, body } = parseStoredPostContent(record.content, t('postUntitled'));
  const authorId = record.user_id ? String(record.user_id) : '';
  const authorUsername = record.username?.trim() || '';
  const displayName = authorUsername || t('userAnonymous');
  const recordAny = record as Record<string, unknown>;
  const recordIdValue = record.Id ?? recordAny.Id ?? recordAny.id;
  const recordId = recordIdValue != null ? String(recordIdValue).trim() : '';
  const publicId = normalizeString(recordAny.or ?? record.or);
  const resolvedId = publicId || recordId || `${Date.now()}`;
  const createdAt = buildPostCreatedAt(record);
  const avatarCandidate = [
    recordAny.avatarUrl,
    recordAny.avatar_url,
    recordAny.avatar,
    recordAny.photoUrl,
    recordAny.photo_url
  ].find((value) => typeof value === 'string' && value.trim());
  const avatarUrl = typeof avatarCandidate === 'string' ? avatarCandidate.trim() : '';
  const categoryCandidate = [
    recordAny.category_slug,
    recordAny.categorySlug,
    (record as { category_slug?: string }).category_slug
  ].find((value) => typeof value === 'string' && value.trim());
  const categorySlug = typeof categoryCandidate === 'string' ? categoryCandidate.trim().toLowerCase() : '';

  const isVerified = verifiedUserIds && authorId && verifiedUserIds.has(authorId);
  const isPremium = parseBoolean(
    recordAny.premium_active
    ?? recordAny.is_premium
    ?? recordAny.isPremium
    ?? recordAny.premiumActive
    ?? recordAny.author_is_premium
    ?? recordAny.authorIsPremium
  );
  const showVerifiedBadge = Boolean(isVerified || isPremium);

  return {
    id: resolvedId,
    recordId: recordId || undefined,
    authorId: authorId || undefined,
    authorUsername: authorUsername || undefined,
    isPremium,
    user: {
      name: displayName,
      handle: authorUsername ? `@${authorUsername}` : `@${t('userAnonymousHandle')}`,
      avatarUrl: avatarUrl || undefined,
      bio: t('memberLabel'),
      verified: showVerifiedBadge
    },
    tag,
    categorySlug: categorySlug || undefined,
    createdAt,
    title,
    content: body || '',
    timestamp: formatTimestamp(createdAt, locale, t),
    likes: 0,
    comments: 0
  };
};

const mapCommentRecord = (
  record: NocoComment,
  fallbackUsername: string,
  verifiedUserIds?: Set<string>
): Comment => {
  const createdAt = record.created_or || record.updated_or || new Date().toISOString();
  const text = (record.comment_text || (record as unknown as { text?: string }).text || '').trim();
  const userId = String(record.user_id || '');
  const authorName = record.username || fallbackUsername;
  const isVerified = verifiedUserIds && userId && verifiedUserIds.has(userId);

  return {
    id: String(record.or || record.Id || `${record.post_id || 'comment'}-${createdAt}`),
    postId: String(record.post_id || ''),
    userId,
    user: {
      name: authorName,
      handle: authorName.includes(' ') ? `@${authorName.replace(/\s+/g, '')}` : `@${authorName}`,
      avatarUrl: undefined, // If we add avatar_url to comment table later, map it here
      verified: !!isVerified
    },
    username: authorName,
    text,
    createdAt
  };
};

const buildCommentState = (comments: NocoComment[], fallbackUsername: string, verifiedUserIds?: Set<string>) => {
  const state: Record<string, Comment[]> = {};

  if (!Array.isArray(comments)) {
    return state;
  }

  comments.forEach((comment) => {
    const postId = comment.post_id ? String(comment.post_id).trim() : '';
    if (!postId) {
      return;
    }

    const mapped = mapCommentRecord(comment, fallbackUsername, verifiedUserIds);
    if (!state[postId]) {
      state[postId] = [];
    }
    state[postId].push(mapped);
  });

  Object.keys(state).forEach((postId) => {
    state[postId].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  return state;
};

type LikeState = {
  count: number;
  liked: boolean;
  likeId?: string | number;
};

const buildLikeState = (likes: NocoLike[], currentUserId: string) => {
  const state: Record<string, LikeState> = {};

  if (!Array.isArray(likes)) {
    return state;
  }

  likes.forEach((like) => {
    const postId = like.post_id ? String(like.post_id).trim() : '';
    if (!postId) {
      return;
    }

    if (!state[postId]) {
      state[postId] = { count: 0, liked: false };
    }

    state[postId].count += 1;

    const likeUserId = like.user_id ? String(like.user_id) : '';
    if (currentUserId && likeUserId === currentUserId) {
      state[postId].liked = true;
      state[postId].likeId = like.Id ?? like.or;
    }
  });

  return state;
};

const getAvatarLetters = (user: NocoUser | null) => {
  const raw = user?.full_name?.trim() || user?.username?.trim() || user?.email?.trim() || '';
  if (!raw) {
    return 'NA';
  }

  const compact = raw.replace(/\s+/g, '');
  const chars = Array.from(compact);
  const first = chars[0] ?? 'N';
  const last = chars[chars.length - 1] ?? first;
  return `${first}${last}`.toUpperCase();
};

export { buildCommentState, buildLikeState, mapPostRecord, mapCommentRecord, getAvatarLetters, type LikeState };
