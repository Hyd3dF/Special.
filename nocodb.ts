import type { PostMedia } from './types';

export type NocoUser = {
  Id?: number | string;
  or?: string;
  full_name?: string;
  username?: string;
  email?: string;
  password_hash?: string;
  subscription_plan?: string;
  subscription_status?: string;
  subscription_start_date?: string;
  subscriptionStartDate?: string;
  subscription_end_date?: string;
  subscriptionEndDate?: string;
  subscription_expires?: string;
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  subscriptionExpires?: string;
  last_payment_invoice?: string;
  lastPaymentInvoice?: string;
  last_payment_date?: string;
  lastPaymentDate?: string;
  is_premium?: boolean | string | number;
  isPremium?: boolean | string | number;
  premium_active?: boolean | string | number;
  premiumActive?: boolean | string | number;
  premium?: boolean | string | number;
  premium_start_date?: string;
  premium_start?: string;
  premiumStartDate?: string;
  premiumStart?: string;
  premium_end_date?: string;
  premium_end?: string;
  premiumEndDate?: string;
  premiumEnd?: string;
  status?: string;
  plan?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoPost = {
  Id?: number | string;
  or?: string;
  user_id?: string;
  username?: string;
  content?: string;
  category_slug?: string;
  premium_active?: boolean | string | number;
  is_premium?: boolean | string | number;
  created_or?: string;
  updated_or?: string;
};

export type NocoLike = {
  Id?: number | string;
  or?: string;
  post_id?: string;
  user_id?: string;
  username?: string;
  liked_date?: string;
  liked_time?: string;
};

export type NocoComment = {
  Id?: number | string;
  or?: string;
  post_id?: string;
  user_id?: string;
  username?: string;
  comment_text?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoChatMessage = {
  Id?: number | string;
  or?: string;
  sender_id?: string;
  sender_username?: string;
  receiver_id?: string;
  receiver_username?: string;
  message_text?: string;
  is_read?: boolean | string | number;
  created_or?: string;
  updated_or?: string;
};

export type NocoSocialLink = {
  Id?: number | string;
  or?: string;
  user_id?: string;
  username?: string;
  instagram_url?: string;
  telegram_url?: string;
  whatsapp_url?: string;
  tiktok_url?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoFollow = {
  Id?: number | string;
  or?: string;
  follower_id?: string;
  follower_username?: string;
  following_id?: string;
  following_username?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoRepostHighlight = {
  Id?: number | string;
  or?: string;
  post_id?: string;
  reposter_id?: string;
  reposter_username?: string;
  target_user_id?: string;
  target_username?: string;
  highlight_day?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoPrivacy = {
  Id?: number | string;
  or?: string;
  user_id?: string;
  username?: string;
  is_private?: boolean | string | number;
  created_or?: string;
  updated_or?: string;
};

export type NocoCommentLike = {
  Id?: number | string;
  or?: string;
  comment_id?: string;
  user_id?: string;
  username?: string;
  created_or?: string;
};

export type NocoCommentReply = {
  Id?: number | string;
  or?: string;
  parent_comment_id?: string;
  post_id?: string;
  user_id?: string;
  username?: string;
  reply_text?: string;
  created_or?: string;
  updated_or?: string;
};

export type NocoVerifiedUser = {
  Id?: number | string;
  or?: string;
  username?: string;
  userId?: string;
  badgeType?: 'blue' | 'red';
  isApproved?: boolean;
  plan?: string;
  red_tick_granted_at?: string;
  subscription_start_at?: string;
  subscription_end_at?: string;
  subscription_status?: string;
  payment_reference?: string;
  last_renewed_at?: string;
};

type AuthResult = { ok: true; user: NocoUser } | { ok: false; error: string };

// API_BASE points to our Netlify Functions at /api/*
// These functions internally call NocoDB - we don't call NocoDB directly from the browser
// The _redirects file routes /api/* → /.netlify/functions/nocodb/:splat
// VITE_API_URL can override when running outside Netlify (e.g., direct function URL)
const rawApiBase = import.meta.env.VITE_API_URL?.trim() || '';
const API_BASE = rawApiBase ? rawApiBase.replace(/\/+$/, '') : '/api';

const toErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
};

const parseResponse = async (response: Response) => {
  const text = await response.text();
  if (!text) {
    return { text: '', parsed: null };
  }
  try {
    return { text, parsed: JSON.parse(text) as unknown };
  } catch {
    return { text, parsed: text };
  }
};

const apiFetch = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const { text: rawText, parsed: data } = await parseResponse(response);
  // Detect HTML response (SPA fallback hit)
  if (contentType.includes('text/html') || rawText.trimStart().startsWith('<!DOCTYPE')) {
    throw new Error('API configuration error: received HTML instead of JSON. Check VITE_API_URL.');
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' && data
        ? (data as { msg?: string; message?: string; error?: string }).msg ||
        (data as { message?: string }).message ||
        (data as { error?: string }).error
        : undefined;
    throw new Error(message || response.statusText || 'Request failed');
  }

  return data as T;
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });

const buildMediaUploadItems = async (media: PostMedia[]) => {
  const uploads = await Promise.all(media.map(async (item) => {
    if (!item) {
      return null;
    }
    if (item.file instanceof File) {
      const base64 = await fileToBase64(item.file);
      return {
        name: item.name || item.file.name,
        type: item.type || item.file.type,
        size: typeof item.size === 'number' ? item.size : item.file.size,
        base64
      };
    }
    if (item.url && item.url.startsWith('data:')) {
      return {
        name: item.name,
        type: item.type,
        size: item.size,
        base64: item.url
      };
    }
    return null;
  }));

  return uploads.filter(Boolean) as Array<{
    name?: string;
    type?: string;
    size?: number;
    base64: string;
  }>;
};

export const isAuthConfigured = () => true;
export const isPostsConfigured = () => true;
export const isLikesConfigured = () => true;
export const isCommentsConfigured = () => true;
export const isChatsConfigured = () => true;
export const isSocialConfigured = () => true;
export const isFollowsConfigured = () => true;
export const isRepostsConfigured = () => true;

export const registerUser = async (payload: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  provider?: 'password' | 'google' | 'github';
}): Promise<AuthResult> => {
  const fullName = payload.fullName.trim();
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (!fullName || !username || !email || !password) {
    return { ok: false, error: 'Complete all fields to register.' };
  }

  const provider = payload.provider;

  try {
    return await apiFetch<AuthResult>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName,
        username,
        email,
        password,
        provider
      })
    });
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
};

export const checkUserExists = async (email: string): Promise<{ exists: boolean }> => {
  const safeEmail = email.trim();
  if (!safeEmail) return { exists: false };

  try {
    return await apiFetch<{ exists: boolean }>(`/auth/check?email=${encodeURIComponent(safeEmail)}`);
  } catch (error) {
    console.error('Error checking user existence:', error);
    return { exists: false };
  }
};

export const lookupUser = async (identifier: string): Promise<NocoUser | null> => {
  const safeIdentifier = identifier.trim();
  if (!safeIdentifier) {
    return null;
  }

  try {
    const result = await apiFetch<{ ok: boolean; user?: NocoUser; error?: string }>(
      `/auth/lookup?identifier=${encodeURIComponent(safeIdentifier)}`
    );
    if (!result?.ok || !result.user) {
      return null;
    }
    return result.user;
  } catch (error) {
    console.error('Error looking up user:', error);
    return null;
  }
};

export const loginUser = async (payload: {
  identifier: string;
  password: string;
}): Promise<AuthResult> => {
  const identifier = payload.identifier.trim();
  const password = payload.password;

  if (!identifier || !password) {
    return { ok: false, error: 'Enter your username or email and password.' };
  }

  try {
    return await apiFetch<AuthResult>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier,
        password
      })
    });
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
};

export const verifyAccount = async (payload: {
  username: string;
  email: string;
  allowEmailOnly?: boolean;
  provider?: 'password' | 'google' | 'github';
}): Promise<AuthResult> => {
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const allowEmailOnly = payload.allowEmailOnly === true;
  const provider = payload.provider;

  if ((!username || !email) && !allowEmailOnly) {
    return { ok: false, error: 'Enter your username and email.' };
  }

  try {
    return await apiFetch<AuthResult>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({
        username,
        email,
        allowEmailOnly,
        provider
      })
    });
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
};

export const updateAccount = async (payload: {
  userId: string;
  username: string;
  email: string;
  password: string;
}): Promise<AuthResult> => {
  const userId = payload.userId.trim();
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (!userId || !username || !email || !password) {
    return { ok: false, error: 'Complete all fields to update your account.' };
  }

  try {
    return await apiFetch<AuthResult>('/auth/password', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        username,
        email,
        password
      })
    });
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
};

export const checkUsernameAvailable = async (
  username: string,
  excludeUserId?: string
): Promise<{ available: boolean; error?: string }> => {
  const safeUsername = username.trim();
  if (!safeUsername) {
    return { available: false, error: 'Username is required.' };
  }

  try {
    const params = new URLSearchParams();
    params.set('username', safeUsername);
    if (excludeUserId) {
      params.set('excludeUserId', excludeUserId);
    }
    return await apiFetch<{ available: boolean; error?: string }>(
      `/auth/check-username?${params.toString()}`
    );
  } catch (error) {
    console.error('Error checking username:', error);
    return { available: false, error: toErrorMessage(error) };
  }
};

export const changeDisplayName = async (payload: {
  userId: string;
  newFullName: string;
  newUsername: string;
}): Promise<AuthResult> => {
  const userId = payload.userId.trim();
  const newFullName = payload.newFullName.trim();
  const newUsername = payload.newUsername.trim();

  if (!userId) {
    return { ok: false, error: 'User ID is required.' };
  }

  if (!newFullName || !newUsername) {
    return { ok: false, error: 'Display name and username are required.' };
  }

  try {
    return await apiFetch<AuthResult>('/auth/change-name', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        newFullName,
        newUsername
      })
    });
  } catch (error) {
    return { ok: false, error: toErrorMessage(error) };
  }
};

type ListPostsOptions = {
  viewerId?: string;
  limit?: number;
  offset?: number;
  fields?: string[];
  authorId?: string;
};

export const listPosts = async (options?: string | ListPostsOptions): Promise<NocoPost[]> => {
  const normalized: ListPostsOptions =
    typeof options === 'string' ? { viewerId: options } : options || {};
  const params = new URLSearchParams();
  if (normalized.viewerId) {
    params.set('viewerId', normalized.viewerId);
  }
  if (typeof normalized.limit === 'number') {
    params.set('limit', String(Math.max(1, Math.floor(normalized.limit))));
  }
  if (typeof normalized.offset === 'number') {
    params.set('offset', String(Math.max(0, Math.floor(normalized.offset))));
  }
  if (normalized.authorId) {
    params.set('authorId', normalized.authorId);
  }
  if (Array.isArray(normalized.fields) && normalized.fields.length > 0) {
    params.set('fields', normalized.fields.join(','));
  }

  const query = params.toString();
  const result = await apiFetch<NocoPost[]>(`/posts${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const searchProfiles = async (
  query: string,
  limit = 25,
  offset = 0
): Promise<NocoUser[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const params = new URLSearchParams();
  params.set('query', safeQuery);
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));
  return apiFetch<NocoUser[]>(`/search/profiles?${params.toString()}`);
};

export const searchPosts = async (
  query: string,
  limit = 25,
  offset = 0,
  viewerId?: string
): Promise<NocoPost[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const params = new URLSearchParams();
  params.set('query', safeQuery);
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));
  if (viewerId) {
    params.set('viewerId', viewerId);
  }
  return apiFetch<NocoPost[]>(`/search/posts?${params.toString()}`);
};

export const getPost = async (postId: string): Promise<NocoPost | null> => {
  const safeId = String(postId || '').trim();
  if (!safeId) return null;
  try {
    return await apiFetch<NocoPost>(`/posts/${encodeURIComponent(safeId)}`);
  } catch (error) {
    console.warn('Post fetch failed:', error);
    return null;
  }
};

export const createPost = async (payload: {
  userId: string;
  username: string;
  content: string;
  categorySlug: string;
}): Promise<NocoPost> => {
  const userId = payload.userId.trim();
  const username = payload.username.trim();
  const content = payload.content.trim();
  const categorySlug = payload.categorySlug.trim();

  if (!userId || !username || !content || !categorySlug) {
    throw new Error('Post payload is incomplete.');
  }

  return apiFetch<NocoPost>('/posts', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      username,
      content,
      categorySlug
    })
  });
};

export const uploadPostMedia = async (payload: {
  userId: string;
  username: string;
  postId: string;
  media: PostMedia[];
}): Promise<{ media: PostMedia[] }> => {
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const postId = String(payload.postId || '').trim();
  const media = Array.isArray(payload.media) ? payload.media : [];

  if (!userId || !username || !postId || media.length === 0) {
    return { media: [] };
  }

  const uploads = await buildMediaUploadItems(media);
  if (uploads.length === 0) {
    return { media: [] };
  }

  return apiFetch<{ media: PostMedia[] }>('/media', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      username,
      postId,
      media: uploads
    })
  });
};

export const deletePost = async (payload: {
  postId: string;
  userId: string;
}): Promise<void> => {
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();

  if (!postId || !userId) {
    throw new Error('Delete payload is incomplete.');
  }

  await apiFetch(`/posts/${encodeURIComponent(postId)}`, {
    method: 'DELETE',
    body: JSON.stringify({ userId })
  });
};

export const listLikes = async (options: {
  postIds?: string[];
  userId?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<NocoLike[]> => {
  const params = new URLSearchParams();
  if (Array.isArray(options.postIds) && options.postIds.length > 0) {
    params.set('postIds', options.postIds.join(','));
  }
  if (options.userId) {
    params.set('userId', options.userId);
  }
  if (typeof options.limit === 'number') {
    params.set('limit', String(Math.max(0, Math.floor(options.limit))));
  }
  if (typeof options.offset === 'number') {
    params.set('offset', String(Math.max(0, Math.floor(options.offset))));
  }
  const query = params.toString();
  const result = await apiFetch<NocoLike[]>(`/likes${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const listFollows = async (): Promise<NocoFollow[]> => {
  const result = await apiFetch<NocoFollow[]>('/follows');
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const createFollow = async (payload: {
  followerId: string;
  followerUsername: string;
  followingId: string;
  followingUsername: string;
}): Promise<NocoFollow> => {
  const followerId = String(payload.followerId || '').trim();
  const followerUsername = String(payload.followerUsername || '').trim();
  const followingId = String(payload.followingId || '').trim();
  const followingUsername = String(payload.followingUsername || '').trim();

  if (!followerId || !followerUsername || !followingId || !followingUsername) {
    throw new Error('Follow payload is incomplete.');
  }

  if (followerId === followingId) {
    throw new Error('Cannot follow yourself.');
  }

  return apiFetch<NocoFollow>('/follows', {
    method: 'POST',
    body: JSON.stringify({
      followerId,
      followerUsername,
      followingId,
      followingUsername
    })
  });
};

export const deleteFollow = async (followId: string | number): Promise<void> => {
  await apiFetch('/follows/' + followId, { method: 'DELETE' });
};

type RepostTarget = {
  userId: string;
  username?: string;
};

type RepostCreateResult = {
  ok: boolean;
  postId: string;
  reposterId: string;
  highlightDay: string;
  createdCount: number;
  skippedCount: number;
  failedCount?: number;
  created?: NocoRepostHighlight[];
  targets?: RepostTarget[];
};

export const listRepostHighlights = async (options: {
  postId?: string;
  reposterId?: string;
  targetUserId?: string;
  highlightDay?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<NocoRepostHighlight[]> => {
  const params = new URLSearchParams();
  if (options.postId) {
    params.set('postId', options.postId);
  }
  if (options.reposterId) {
    params.set('reposterId', options.reposterId);
  }
  if (options.targetUserId) {
    params.set('targetUserId', options.targetUserId);
  }
  if (options.highlightDay) {
    params.set('highlightDay', options.highlightDay);
  }
  if (typeof options.limit === 'number') {
    params.set('limit', String(Math.max(0, Math.floor(options.limit))));
  }
  if (typeof options.offset === 'number') {
    params.set('offset', String(Math.max(0, Math.floor(options.offset))));
  }

  const query = params.toString();
  const result = await apiFetch<NocoRepostHighlight[]>(`/reposts${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const createRepostHighlights = async (payload: {
  postId: string;
  reposterId: string;
  reposterUsername: string;
}): Promise<RepostCreateResult> => {
  const postId = String(payload.postId || '').trim();
  const reposterId = String(payload.reposterId || '').trim();
  const reposterUsername = String(payload.reposterUsername || '').trim();

  if (!postId || !reposterId) {
    throw new Error('Repost payload is incomplete.');
  }

  return apiFetch<RepostCreateResult>('/reposts', {
    method: 'POST',
    body: JSON.stringify({
      postId,
      reposterId,
      reposterUsername
    })
  });
};

export const deleteRepostHighlights = async (payload: {
  postId: string;
  reposterId: string;
  highlightDay?: string;
}): Promise<{ ok: boolean; deletedCount: number }> => {
  const postId = String(payload.postId || '').trim();
  const reposterId = String(payload.reposterId || '').trim();
  const highlightDay = String(payload.highlightDay || '').trim();

  if (!postId || !reposterId) {
    throw new Error('Repost payload is incomplete.');
  }

  return apiFetch<{ ok: boolean; deletedCount: number }>('/reposts', {
    method: 'DELETE',
    body: JSON.stringify({
      postId,
      reposterId,
      highlightDay: highlightDay || undefined
    })
  });
};

export const listRepostCounts = async (postIds?: string[]): Promise<Record<string, number>> => {
  const params = new URLSearchParams();
  if (Array.isArray(postIds) && postIds.length > 0) {
    params.set('postIds', postIds.join(','));
  }

  const query = params.toString();
  const result = await apiFetch<Record<string, number> | { counts?: Record<string, number> }>(
    `/reposts/counts${query ? `?${query}` : ''}`
  );

  if (result && typeof result === 'object' && 'counts' in result) {
    return (result as { counts?: Record<string, number> }).counts || {};
  }

  return result as Record<string, number>;
};

export const createLike = async (payload: {
  postId: string;
  userId: string;
  username: string;
  likedAt: Date;
}): Promise<NocoLike> => {
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const likedAt = payload.likedAt;

  if (!postId || !userId || !username) {
    throw new Error('Like payload is incomplete.');
  }

  if (!(likedAt instanceof Date) || Number.isNaN(likedAt.getTime())) {
    throw new Error('Like timestamp is invalid.');
  }

  return apiFetch<NocoLike>('/likes', {
    method: 'POST',
    body: JSON.stringify({
      postId,
      userId,
      username,
      likedAt: likedAt.toISOString()
    })
  });
};

export const deleteLike = async (likeId: string | number): Promise<void> => {
  await apiFetch('/likes/' + likeId, { method: 'DELETE' });
};

export const listComments = async (options: {
  postId?: string;
  postIds?: string[];
  limit?: number;
  offset?: number;
} = {}): Promise<NocoComment[]> => {
  const params = new URLSearchParams();
  if (options.postId) {
    params.set('postId', options.postId);
  } else if (Array.isArray(options.postIds) && options.postIds.length > 0) {
    params.set('postIds', options.postIds.join(','));
  }
  params.set('limit', String(Math.max(0, Math.floor(options.limit ?? 1000))));
  params.set('offset', String(Math.max(0, Math.floor(options.offset ?? 0))));

  const query = params.toString();
  const result = await apiFetch<NocoComment[]>(`/comments${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const listLikeSummaries = async (
  postIds: string[],
  viewerId?: string
): Promise<{ counts: Record<string, number>; likedPostIds: string[]; viewerLikeIds?: Record<string, string> }> => {
  const params = new URLSearchParams();
  if (Array.isArray(postIds) && postIds.length > 0) {
    params.set('postIds', postIds.join(','));
  }
  if (viewerId) {
    params.set('viewerId', viewerId);
  }
  params.set('summary', '1');
  const query = params.toString();
  return apiFetch<{ counts: Record<string, number>; likedPostIds: string[]; viewerLikeIds?: Record<string, string> }>(
    `/likes${query ? `?${query}` : ''}`
  );
};

export const listCommentCounts = async (postIds: string[]): Promise<Record<string, number>> => {
  const params = new URLSearchParams();
  if (Array.isArray(postIds) && postIds.length > 0) {
    params.set('postIds', postIds.join(','));
  }
  params.set('summary', '1');
  const query = params.toString();
  const result = await apiFetch<{ counts?: Record<string, number> }>(
    `/comments${query ? `?${query}` : ''}`
  );
  return result.counts || {};
};

export const listPostMedia = async (postIds: string[]): Promise<Record<string, PostMedia[]>> => {
  const safePostIds = Array.isArray(postIds)
    ? postIds.map((value) => String(value || '').trim()).filter(Boolean)
    : [];
  if (safePostIds.length === 0) {
    return {};
  }

  const params = new URLSearchParams();
  params.set('postIds', safePostIds.join(','));
  const query = params.toString();
  const result = await apiFetch<{ mediaByPostId?: Record<string, PostMedia[]> }>(
    `/media${query ? `?${query}` : ''}`
  );
  return result.mediaByPostId || {};
};

export const createComment = async (payload: {
  postId: string;
  userId: string;
  username: string;
  text: string;
}): Promise<NocoComment> => {
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const text = String(payload.text || '').trim();

  if (!postId || !userId || !username || !text) {
    throw new Error('Comment payload is incomplete.');
  }

  return apiFetch<NocoComment>('/comments', {
    method: 'POST',
    body: JSON.stringify({
      postId,
      userId,
      username,
      text
    })
  });
};

// ============================================================
// COMMENT LIKES
// ============================================================

export const listCommentLikes = async (
  commentId?: string,
  limit = 1000,
  offset = 0
): Promise<NocoCommentLike[]> => {
  const params = new URLSearchParams();
  if (commentId) {
    params.set('commentId', commentId);
  }
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));

  const query = params.toString();
  const result = await apiFetch<NocoCommentLike[]>(`/comment-likes${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const listCommentLikesForIds = async (
  commentIds: string[],
  limit = 1000,
  offset = 0
): Promise<NocoCommentLike[]> => {
  const params = new URLSearchParams();
  if (Array.isArray(commentIds) && commentIds.length > 0) {
    params.set('commentIds', commentIds.join(','));
  }
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));

  const query = params.toString();
  const result = await apiFetch<NocoCommentLike[]>(`/comment-likes${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const createCommentLike = async (payload: {
  commentId: string;
  userId: string;
  username: string;
}): Promise<NocoCommentLike> => {
  const commentId = String(payload.commentId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();

  if (!commentId || !userId || !username) {
    throw new Error('Comment like payload is incomplete.');
  }

  return apiFetch<NocoCommentLike>('/comment-likes', {
    method: 'POST',
    body: JSON.stringify({
      commentId,
      userId,
      username
    })
  });
};

export const deleteCommentLike = async (likeId: string | number): Promise<void> => {
  await apiFetch('/comment-likes/' + likeId, { method: 'DELETE' });
};

// ============================================================
// COMMENT REPLIES
// ============================================================

export const listCommentReplies = async (
  parentCommentId?: string,
  postId?: string,
  limit = 1000,
  offset = 0
): Promise<NocoCommentReply[]> => {
  const params = new URLSearchParams();
  if (parentCommentId) {
    params.set('parentCommentId', parentCommentId);
  }
  if (postId) {
    params.set('postId', postId);
  }
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));

  const query = params.toString();
  const result = await apiFetch<NocoCommentReply[]>(`/comment-replies${query ? `?${query}` : ''}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const createCommentReply = async (payload: {
  parentCommentId: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
}): Promise<NocoCommentReply> => {
  const parentCommentId = String(payload.parentCommentId || '').trim();
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const text = String(payload.text || '').trim();

  if (!parentCommentId || !postId || !userId || !username || !text) {
    throw new Error('Comment reply payload is incomplete.');
  }

  return apiFetch<NocoCommentReply>('/comment-replies', {
    method: 'POST',
    body: JSON.stringify({
      parentCommentId,
      postId,
      userId,
      username,
      text
    })
  });
};

export const listChatMessages = async (
  userId: string,
  otherUserId?: string,
  limit = 200,
  offset = 0
): Promise<NocoChatMessage[]> => {
  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    return [];
  }

  const params = new URLSearchParams();
  params.set('userId', safeUserId);
  const safeOtherUserId = String(otherUserId || '').trim();
  if (safeOtherUserId) {
    params.set('otherUserId', safeOtherUserId);
  }
  params.set('limit', String(Math.max(0, Math.floor(limit))));
  params.set('offset', String(Math.max(0, Math.floor(offset))));

  const result = await apiFetch<NocoChatMessage[]>(`/chats?${params.toString()}`);
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const createChatMessage = async (payload: {
  senderId: string;
  senderUsername: string;
  receiverId: string;
  receiverUsername: string;
  messageText: string;
}): Promise<NocoChatMessage> => {
  const senderId = String(payload.senderId || '').trim();
  const senderUsername = String(payload.senderUsername || '').trim();
  const receiverId = String(payload.receiverId || '').trim();
  const receiverUsername = String(payload.receiverUsername || '').trim();
  const messageText = String(payload.messageText || '').trim();

  if (!senderId || !senderUsername || !receiverId || !receiverUsername || !messageText) {
    throw new Error('Chat payload is incomplete.');
  }

  return apiFetch<NocoChatMessage>('/chats', {
    method: 'POST',
    body: JSON.stringify({
      senderId,
      senderUsername,
      receiverId,
      receiverUsername,
      messageText
    })
  });
};

export const listVerifiedUsers = async (): Promise<NocoVerifiedUser[]> => {
  const result = await apiFetch<NocoVerifiedUser[]>('/verified-users');
  if (!Array.isArray(result)) {
    return [];
  }
  return result;
};

export const getSocialLinks = async (userId: string): Promise<NocoSocialLink | null> => {
  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    throw new Error('Missing user id for social links.');
  }

  return apiFetch<NocoSocialLink | null>(`/social?userId=${encodeURIComponent(safeUserId)}`);
};

export const upsertSocialLinks = async (payload: {
  userId: string;
  username: string;
  instagramUrl?: string;
  telegramUrl?: string;
  whatsappUrl?: string;
  tiktokUrl?: string;
}): Promise<NocoSocialLink> => {
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();

  if (!userId || !username) {
    throw new Error('Social links payload is incomplete.');
  }

  return apiFetch<NocoSocialLink>('/social', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      username,
      instagramUrl: payload.instagramUrl?.trim() || '',
      telegramUrl: payload.telegramUrl?.trim() || '',
      whatsappUrl: payload.whatsappUrl?.trim() || '',
      tiktokUrl: payload.tiktokUrl?.trim() || ''
    })
  });
};

// ============================================================
// PRIVACY
// ============================================================

export const isPrivacyConfigured = () => true;

export const getPrivacy = async (userId: string): Promise<NocoPrivacy | null> => {
  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    return null;
  }

  try {
    return await apiFetch<NocoPrivacy | null>(`/privacy?userId=${encodeURIComponent(safeUserId)}`);
  } catch {
    return null;
  }
};

export const listAllPrivacy = async (): Promise<Record<string, boolean>> => {
  try {
    return await apiFetch<Record<string, boolean>>('/privacy/all');
  } catch {
    return {};
  }
};

export const upsertPrivacy = async (payload: {
  userId: string;
  username: string;
  isPrivate: boolean;
}): Promise<NocoPrivacy> => {
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();

  if (!userId || !username) {
    throw new Error('Privacy payload is incomplete.');
  }

  return apiFetch<NocoPrivacy>('/privacy', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      username,
      isPrivate: payload.isPrivate
    })
  });
};

export const checkFollowRelation = async (viewerId: string, targetUserId: string): Promise<boolean> => {
  const safeViewerId = String(viewerId || '').trim();
  const safeTargetId = String(targetUserId || '').trim();

  if (!safeViewerId || !safeTargetId) {
    return false;
  }

  if (safeViewerId === safeTargetId) {
    return true; // User always has access to their own profile
  }

  try {
    const result = await apiFetch<{ isFollowing: boolean }>(`/privacy/check-follow?viewerId=${encodeURIComponent(safeViewerId)}&targetUserId=${encodeURIComponent(safeTargetId)}`);
    return result?.isFollowing ?? false;
  } catch {
    return false;
  }
};
