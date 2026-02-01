import { vercelAdapter } from '../utils/vercel-adapter.js';
import 'dotenv/config';
import { createHash, randomBytes, randomUUID } from 'crypto';
import argon2 from 'argon2';

const coreConfig = {
  baseUrl: process.env.NC_BASE_URL || process.env.VITE_NC_BASE_URL,
  baseId: process.env.NC_BASE_ID || process.env.VITE_NC_BASE_ID,
  tableId: process.env.NC_TABLE_ID || process.env.VITE_NC_TABLE_ID,
  tableName: process.env.NC_TABLE_NAME || process.env.VITE_NC_TABLE_NAME,
  postsTableId: process.env.NC_POSTS_TABLE_ID || process.env.VITE_NC_POSTS_TABLE_ID,
  postsTableName: process.env.NC_POSTS_TABLE_NAME || process.env.VITE_NC_POSTS_TABLE_NAME,
  likesTableId: process.env.NC_LIKES_TABLE_ID || process.env.VITE_NC_LIKES_TABLE_ID,
  likesTableName: process.env.NC_LIKES_TABLE_NAME || process.env.VITE_NC_LIKES_TABLE_NAME || 'likes',
  followsTableId: process.env.NC_FOLLOWS_TABLE_ID || process.env.VITE_NC_FOLLOWS_TABLE_ID,
  followsTableName: process.env.NC_FOLLOWS_TABLE_NAME || process.env.VITE_NC_FOLLOWS_TABLE_NAME,
  commentsTableId: process.env.NC_COMMENTS_TABLE_ID || process.env.VITE_NC_COMMENTS_TABLE_ID,
  commentsTableName: process.env.NC_COMMENTS_TABLE_NAME || process.env.VITE_NC_COMMENTS_TABLE_NAME,
  repostHighlightsTableId: process.env.NC_REPOST_HIGHLIGHTS_TABLE_ID || process.env.VITE_NC_REPOST_HIGHLIGHTS_TABLE_ID,
  repostHighlightsTableName: process.env.NC_REPOST_HIGHLIGHTS_TABLE_NAME || process.env.VITE_NC_REPOST_HIGHLIGHTS_TABLE_NAME,
  socialTableId: process.env.NC_SOCIAL_TABLE_ID || process.env.VITE_NC_SOCIAL_TABLE_ID,
  socialTableName: process.env.NC_SOCIAL_TABLE_NAME || process.env.VITE_NC_SOCIAL_TABLE_NAME,
  chatTableId: process.env.NC_CHAT_TABLE_ID || process.env.VITE_NC_CHAT_TABLE_ID,
  chatTableName: process.env.NC_CHAT_TABLE_NAME || process.env.VITE_NC_CHAT_TABLE_NAME,
  rateLimitsTableId: process.env.NC_RATE_LIMITS_TABLE_ID || process.env.VITE_NC_RATE_LIMITS_TABLE_ID,
  rateLimitsTableName: process.env.NC_RATE_LIMITS_TABLE_NAME || process.env.VITE_NC_RATE_LIMITS_TABLE_NAME || 'rate_limits',
  privacyTableId: process.env.NC_PRIVACY_TABLE_ID || process.env.VITE_NC_PRIVACY_TABLE_ID,
  privacyTableName: process.env.NC_PRIVACY_TABLE_NAME || process.env.VITE_NC_PRIVACY_TABLE_NAME || 'user_privacy',
  commentLikesTableId: process.env.NC_COMMENT_LIKES_TABLE_ID || process.env.VITE_NC_COMMENT_LIKES_TABLE_ID,
  commentLikesTableName: process.env.NC_COMMENT_LIKES_TABLE_NAME || process.env.VITE_NC_COMMENT_LIKES_TABLE_NAME || 'comment_likes',
  commentRepliesTableId: process.env.NC_COMMENT_REPLIES_TABLE_ID || process.env.VITE_NC_COMMENT_REPLIES_TABLE_ID,
  commentRepliesTableName: process.env.NC_COMMENT_REPLIES_TABLE_NAME || process.env.VITE_NC_COMMENT_REPLIES_TABLE_NAME || 'comment_replies',
  verifiedUsersTableId: process.env.NC_VERIFIED_USERS_TABLE_ID || process.env.VITE_NC_VERIFIED_USERS_TABLE_ID,
  apiKey: process.env.NC_API_KEY || process.env.VITE_NC_API_KEY
};

const mediaConfig = {
  baseUrl: process.env.NC_MEDIA_BASE_URL || process.env.NC_BASE_URL || process.env.VITE_NC_BASE_URL,
  baseId: process.env.NC_MEDIA_BASE_ID,
  tableId: process.env.NC_MEDIA_TABLE_ID,
  tableName: process.env.NC_MEDIA_TABLE_NAME,
  apiKey: process.env.NC_MEDIA_API_KEY || process.env.NC_API_KEY || process.env.VITE_NC_API_KEY
};

const usersTableRef = coreConfig.tableId || coreConfig.tableName || '';
const postsTableRef = coreConfig.postsTableId || coreConfig.postsTableName || '';
const likesTableRef = coreConfig.likesTableId || coreConfig.likesTableName || '';
const followsTableRef = coreConfig.followsTableId || coreConfig.followsTableName || 'follows';
const commentsTableRef = coreConfig.commentsTableId || coreConfig.commentsTableName || '';
const repostHighlightsTableRef = coreConfig.repostHighlightsTableId || coreConfig.repostHighlightsTableName || 'repost_highlights';
const socialTableRef = coreConfig.socialTableId || coreConfig.socialTableName || 'social_media';
const chatTableRef = coreConfig.chatTableId || coreConfig.chatTableName || '';
const rateLimitsTableRef = coreConfig.rateLimitsTableId || coreConfig.rateLimitsTableName || 'rate_limits';
const privacyTableRef = coreConfig.privacyTableId || coreConfig.privacyTableName || 'user_privacy';
const commentLikesTableRef = coreConfig.commentLikesTableId || coreConfig.commentLikesTableName || 'comment_likes';
const commentRepliesTableRef = coreConfig.commentRepliesTableId || coreConfig.commentRepliesTableName || 'comment_replies';
const verifiedUsersTableRef = coreConfig.verifiedUsersTableId || 'verified_users';
const mediaTableRef = mediaConfig.tableId || mediaConfig.tableName || 'user_media';

const hasCoreConfig = () => Boolean(coreConfig.baseUrl && coreConfig.baseId && coreConfig.apiKey);
const hasMediaConfig = () => Boolean(mediaConfig.baseUrl && mediaConfig.baseId && mediaConfig.apiKey && mediaTableRef);

const buildUrl = (baseUrl, baseId, path) => {
  const cleanBaseUrl = baseUrl.replace(/\/+$/, '');
  return `${cleanBaseUrl}/api/v1/db/data/v1/${baseId}/${path}`;
};

const buildStorageUrl = (baseUrl) => {
  const cleanBaseUrl = baseUrl.replace(/\/+$/, '');
  return `${cleanBaseUrl}/api/v1/db/storage/upload`;
};

const jsonResponse = (statusCode, payload, extraHeaders = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    ...extraHeaders
  },
  body: JSON.stringify(payload)
});

const getHeader = (headers, name) => {
  if (!headers) {
    return '';
  }
  const direct = headers[name];
  if (direct) {
    return direct;
  }
  const lowerName = name.toLowerCase();
  const matchKey = Object.keys(headers).find((key) => key.toLowerCase() === lowerName);
  return matchKey ? headers[matchKey] : '';
};

const getClientIp = (event) => {
  const headers = event?.headers || {};

  // Priority 1: Netlify's direct client IP header (most reliable on Netlify)
  const nfClientIp = getHeader(headers, 'x-nf-client-connection-ip');
  if (nfClientIp) {
    const ip = String(nfClientIp).split(',')[0].trim();
    console.log('[IP-DEBUG] Source: x-nf-client-connection-ip | Raw:', nfClientIp, '| Extracted:', ip);
    return ip;
  }

  // Priority 2: X-Forwarded-For (first IP is the original client)
  const forwarded = getHeader(headers, 'x-forwarded-for');
  if (forwarded) {
    const ip = String(forwarded).split(',')[0].trim();
    console.log('[IP-DEBUG] Source: x-forwarded-for | Raw:', forwarded, '| Extracted:', ip);
    return ip;
  }

  // Priority 3: X-Real-IP
  const realIp = getHeader(headers, 'x-real-ip');
  if (realIp) {
    const ip = String(realIp).trim();
    console.log('[IP-DEBUG] Source: x-real-ip | Raw:', realIp, '| Extracted:', ip);
    return ip;
  }

  // Priority 4: CF-Connecting-IP (Cloudflare)
  const cfIp = getHeader(headers, 'cf-connecting-ip');
  if (cfIp) {
    const ip = String(cfIp).trim();
    console.log('[IP-DEBUG] Source: cf-connecting-ip | Raw:', cfIp, '| Extracted:', ip);
    return ip;
  }

  // Priority 5: True-Client-IP (Akamai, Cloudflare Enterprise)
  const trueClientIp = getHeader(headers, 'true-client-ip');
  if (trueClientIp) {
    const ip = String(trueClientIp).trim();
    console.log('[IP-DEBUG] Source: true-client-ip | Raw:', trueClientIp, '| Extracted:', ip);
    return ip;
  }

  // Fallback: Log all headers for debugging if no IP found
  console.warn('[IP-DEBUG] No IP header found. Available headers:', Object.keys(headers).join(', '));
  return '';
};

const logAuthRateEvent = (label, details) => {
  console.warn('[AUTH-RATE]', label, JSON.stringify(details));
};

const toErrorMessage = (error) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
};

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const parseJson = async (response) => {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const ncFetchWith = async (cfg, path, options = {}) => {
  if (!cfg.baseUrl || !cfg.baseId || !cfg.apiKey) {
    throw new Error('Missing NocoDB base config. Check server env.');
  }

  const headers = new Headers(options.headers || {});
  headers.set('xc-token', cfg.apiKey);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildUrl(cfg.baseUrl, cfg.baseId, path), {
    ...options,
    headers
  });

  const data = await parseJson(response);
  if (!response.ok) {
    const message = data && (data.msg || data.message || data.error);
    throw new Error(message || response.statusText || 'Request failed');
  }

  return data;
};

const ncFetch = (path, options = {}) => ncFetchWith(coreConfig, path, options);
const ncMediaFetch = (path, options = {}) => ncFetchWith(mediaConfig, path, options);

const buildWhereCandidates = (field, value) => {
  const trimmed = value.trim();
  const safeDouble = trimmed.replace(/"/g, '\\"');
  const safeSingle = trimmed.replace(/'/g, "\\'");

  return [
    `(${field},eq,${trimmed})`,
    `(${field},eq,"${safeDouble}")`,
    `(${field},eq,'${safeSingle}')`
  ];
};

const extractList = (data) => {
  if (!data || typeof data !== 'object') {
    return [];
  }

  const recordList = data.list || data.records || data.data;
  return Array.isArray(recordList) ? recordList : [];
};

const stripDataUrlPrefix = (value) => {
  const text = String(value || '').trim();
  if (!text) {
    return '';
  }
  const marker = 'base64,';
  const index = text.indexOf(marker);
  return index >= 0 ? text.slice(index + marker.length) : text;
};

const toAbsoluteUrl = (baseUrl, value) => {
  const text = String(value || '').trim();
  if (!text) {
    return '';
  }
  if (/^https?:\/\//i.test(text)) {
    return text;
  }
  const cleanBaseUrl = String(baseUrl || '').replace(/\/+$/, '');
  return `${cleanBaseUrl}/${text.replace(/^\/+/, '')}`;
};

const normalizeUploadFile = (data) => {
  if (Array.isArray(data) && data.length > 0) {
    return data[0];
  }
  if (data && Array.isArray(data.data) && data.data.length > 0) {
    return data.data[0];
  }
  if (data && Array.isArray(data.files) && data.files.length > 0) {
    return data.files[0];
  }
  return data || null;
};

const buildAttachmentPayload = (fileInfo) => {
  if (!fileInfo) {
    return null;
  }
  const name =
    fileInfo.title
    || fileInfo.name
    || fileInfo.filename
    || fileInfo.originalname
    || 'upload';
  const rawUrl = fileInfo.url || fileInfo.fileUrl || fileInfo.path || '';
  const resolvedUrl = toAbsoluteUrl(mediaConfig.baseUrl, rawUrl);
  const path = fileInfo.path || rawUrl || '';
  return {
    title: name,
    mimetype: fileInfo.mimetype || fileInfo.type || '',
    size: Number(fileInfo.size || fileInfo.bytes || 0) || 0,
    url: resolvedUrl || rawUrl,
    path
  };
};

const uploadMediaFile = async (payload) => {
  if (!hasMediaConfig()) {
    throw new Error('Missing media config. Check Netlify env.');
  }
  const base64 = stripDataUrlPrefix(payload?.base64 || '');
  if (!base64) {
    throw createHttpError(400, 'Missing media payload.');
  }

  const buffer = Buffer.from(base64, 'base64');
  const blob = new Blob([buffer], { type: payload?.type || 'application/octet-stream' });
  const formData = new FormData();
  formData.append('file', blob, payload?.name || 'upload');

  const response = await fetch(buildStorageUrl(mediaConfig.baseUrl), {
    method: 'POST',
    headers: {
      'xc-token': mediaConfig.apiKey
    },
    body: formData
  });

  const data = await parseJson(response);
  if (!response.ok) {
    const message = data && (data.msg || data.message || data.error);
    throw new Error(message || response.statusText || 'Upload failed');
  }

  return normalizeUploadFile(data);
};

const createMediaRecord = async ({ userId, username, postId, attachment }) => {
  if (!hasMediaConfig() || !mediaTableRef) {
    throw new Error('Missing media config. Check Netlify env.');
  }
  const now = new Date().toISOString();
  const basePayload = {
    or: generatePublicId(),
    user_id: userId,
    username,
    photo_url: attachment?.url || '',
    photo_file: attachment ? [attachment] : [],
    created_or: now,
    updated_or: now
  };

  const tryCreate = (payload) => ncMediaFetch(mediaTableRef, {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const safePostId = String(postId || '').trim();
  if (!safePostId) {
    console.log('[MEDIA] Creating media record without postId (e.g., avatar upload)');
    return tryCreate(basePayload);
  }

  const isFieldMissing = (error) => {
    const message = toErrorMessage(error).toLowerCase();
    if (message.includes('not found')) {
      return message.includes('field') || message.includes('column') || message.includes('alias');
    }
    return false;
  };

  const fieldNames = ['post_id', 'postId', 'post_or', 'postOr'];
  const candidates = [
    { ...basePayload, post_id: safePostId },
    { ...basePayload, postId: safePostId },
    { ...basePayload, post_or: safePostId },
    { ...basePayload, postOr: safePostId }
  ];

  let lastError = null;
  for (let i = 0; i < candidates.length; i++) {
    const payload = candidates[i];
    const fieldName = fieldNames[i];
    try {
      const result = await tryCreate(payload);
      console.log(`[MEDIA] Successfully created media record with field '${fieldName}' for postId:`, safePostId);
      return result;
    } catch (error) {
      lastError = error;
      console.log(`[MEDIA] Field '${fieldName}' failed:`, toErrorMessage(error));
      if (!isFieldMissing(error)) {
        throw error;
      }
    }
  }

  // None of the field candidates worked - log warning and create without post_id
  console.warn('[MEDIA] WARNING: All post_id field candidates failed for postId:', safePostId);
  console.warn('[MEDIA] Creating orphan media record (not linked to post). Check media table schema!');
  const orphanResult = await tryCreate(basePayload);
  console.warn('[MEDIA] Created orphan record with ID:', orphanResult?.or || orphanResult?.Id);
  return orphanResult;
};

const createMediaRecords = async ({ userId, username, postId, post_id, post_or, postOr, media }) => {
  const safeUserId = String(userId || '').trim();
  const safeUsername = String(username || '').trim();
  const safePostId = String(postId || post_id || post_or || postOr || '').trim();
  const safeMedia = Array.isArray(media) ? media.filter(Boolean) : [];

  if (!safeUserId || !safeUsername) {
    throw createHttpError(400, 'Missing media user info.');
  }
  if (safeMedia.length === 0) {
    return [];
  }

  const results = [];
  for (const item of safeMedia) {
    const fileInfo = await uploadMediaFile(item);
    const attachment = buildAttachmentPayload(fileInfo);
    const record = await createMediaRecord({
      userId: safeUserId,
      username: safeUsername,
      postId: safePostId,
      attachment
    });
    results.push({
      record,
      media: {
        url: attachment?.url || '',
        name: item.name || attachment?.title || '',
        type: item.type || attachment?.mimetype || '',
        size: typeof item.size === 'number' ? item.size : attachment?.size
      }
    });
  }

  return results;
};

const parseFieldsParam = (value) =>
  String(value || '')
    .split(',')
    .map((field) => field.trim())
    .filter(Boolean);

const buildFieldsParam = (baseFields, extraFields = []) => {
  const fieldSet = new Set(
    [...baseFields, ...extraFields].map((field) => String(field || '').trim()).filter(Boolean)
  );
  return Array.from(fieldSet).join(',');
};

const fetchAllTableRecords = async ({ tableRef, where, fields, limit = 1000 }) => {
  if (!tableRef) {
    return [];
  }

  const safeLimit = Math.max(1, Math.min(limit, 1000));
  const all = [];
  let offset = 0;

  while (true) {
    const params = new URLSearchParams();
    if (where) {
      params.set('where', where);
    }
    if (fields) {
      params.set('fields', fields);
    }
    params.set('limit', String(safeLimit));
    params.set('offset', String(Math.max(0, offset)));

    const data = await ncFetch(`${tableRef}?${params.toString()}`);
    const list = extractList(data);
    all.push(...list);

    if (list.length < safeLimit) {
      break;
    }
    offset += list.length;
  }

  return all;
};

const MAX_SEARCH_LIMIT = 50;
const MAX_CHAT_LIMIT = 200;
const FALLBACK_BATCH_SIZE = 250;
const POST_LIMIT_STANDARD = 250;
const POST_LIMIT_PREMIUM = 1000;
const DEFAULT_FEED_LIMIT = 50;

const toPositiveInt = (value, fallback) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }
  return Math.floor(parsed);
};

const toRateLimitInt = (value, fallback) => {
  const parsed = toPositiveInt(value, fallback);
  return parsed <= 0 ? fallback : parsed;
};

const toBoolean = (value) => {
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

const toTimestamp = (value) => {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.getTime();
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
};

const normalizeLowerValue = (value) => String(value || '').trim().toLowerCase();

const normalizeAuthProvider = (value) => {
  const normalized = normalizeLowerValue(value);
  if (normalized === 'google' || normalized === 'github') {
    return normalized;
  }
  return 'password';
};

const getUserAuthProvider = (user) => {
  const hash = String(user?.password_hash || '').trim();
  if (hash.startsWith('oauth:')) {
    const provider = normalizeLowerValue(hash.slice('oauth:'.length));
    return provider || 'oauth';
  }
  return 'password';
};

const buildProviderMismatchError = (provider) => {
  const normalized = normalizeLowerValue(provider);
  if (!normalized || normalized === 'password') {
    return 'This account uses email/password sign-in. Please use your email and password.';
  }
  if (normalized === 'google' || normalized === 'github') {
    return `This account uses ${normalized} sign-in. Please use the ${normalized} button.`;
  }
  return 'This account uses a social sign-in. Please use the same provider you used to register.';
};

const stripSensitiveUser = (user) => {
  if (!user || typeof user !== 'object') {
    return user;
  }
  const safeUser = { ...user };
  delete safeUser.password_hash;
  return safeUser;
};

const isPremiumActive = (user) => {
  if (!user || typeof user !== 'object') {
    return false;
  }
  const record = user;
  const plan = normalizeLowerValue(
    record.subscription_plan
    ?? record.subscriptionPlan
    ?? record.plan
  );
  if (plan && plan !== 'premium') {
    return false;
  }
  const hasPremiumFlag = toBoolean(
    record.is_premium
    ?? record.isPremium
    ?? record.premium_active
    ?? record.premiumActive
    ?? record.premium
  );
  if (!plan && !hasPremiumFlag) {
    return false;
  }
  const status = normalizeLowerValue(
    record.subscription_status
    ?? record.subscriptionStatus
    ?? record.status
  );
  if (status && status !== 'active') {
    return false;
  }
  const expiresAt = toTimestamp(
    record.subscription_expires
    ?? record.subscriptionExpires
    ?? record.subscription_end_date
    ?? record.subscriptionEndDate
    ?? record.premium_end_date
    ?? record.premiumEndDate
    ?? record.premium_end
    ?? record.premiumEnd
  );
  if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
    if (expiresAt <= Date.now()) {
      return false;
    }
  }
  return true;
};

const getPostBodyText = (value) => {
  const raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  const lines = raw.split('\n');
  const firstLine = lines[0]?.trim() ?? '';
  if (firstLine.startsWith('#') && lines.length >= 2) {
    return lines.slice(2).join('\n').trim();
  }
  return raw;
};

const attachPremiumFlagsToPosts = async (posts = []) => {
  if (!Array.isArray(posts) || posts.length === 0) {
    return [];
  }
  const userIds = Array.from(
    new Set(
      posts
        .map((post) => String(post?.user_id || '').trim())
        .filter(Boolean)
    )
  );
  if (userIds.length === 0) {
    return posts.map((post) => ({ ...post, premium_active: false }));
  }

  const premiumMap = new Map();
  await Promise.all(
    userIds.map(async (userId) => {
      try {
        const user = await findUserById(userId);
        premiumMap.set(userId, isPremiumActive(user));
      } catch (error) {
        premiumMap.set(userId, false);
      }
    })
  );

  return posts.map((post) => {
    const authorId = String(post?.user_id || '').trim();
    const premiumActive = authorId ? premiumMap.get(authorId) === true : false;
    return { ...post, premium_active: premiumActive };
  });
};

const createAuthRateLimiter = ({ windowMs, maxAttempts, banMs, pruneIntervalMs, staleMs }) => {
  const entries = new Map();
  let lastPrunedAt = 0;

  const prune = (now) => {
    if (now - lastPrunedAt < pruneIntervalMs) {
      return;
    }
    lastPrunedAt = now;
    for (const [key, entry] of entries.entries()) {
      const banExpired = entry.banUntil && entry.banUntil <= now;
      const isStale = now - entry.lastSeen > staleMs;
      if (isStale || (banExpired && now - entry.firstSeen > windowMs)) {
        entries.delete(key);
      }
    }
  };

  const check = (key, now) => {
    prune(now);
    const entry = entries.get(key);
    if (entry && entry.banUntil && entry.banUntil > now) {
      const retryAfter = Math.ceil((entry.banUntil - now) / 1000);
      return { allowed: false, retryAfter, banUntil: entry.banUntil };
    }
    return { allowed: true };
  };

  const recordFailure = (key, now) => {
    prune(now);
    const entry = entries.get(key) || {
      attempts: 0,
      firstSeen: now,
      lastSeen: now,
      banUntil: 0
    };

    if (now - entry.firstSeen > windowMs) {
      entry.attempts = 0;
      entry.firstSeen = now;
    }

    entry.attempts += 1;
    entry.lastSeen = now;

    if (entry.attempts >= maxAttempts) {
      entry.banUntil = now + banMs;
      entry.attempts = 0;
      entry.firstSeen = now;
      entries.set(key, entry);
      return { banTriggered: true, banUntil: entry.banUntil };
    }

    entries.set(key, entry);
    return { banTriggered: false, remaining: Math.max(0, maxAttempts - entry.attempts) };
  };

  const recordSuccess = (key) => {
    entries.delete(key);
  };

  return { check, recordFailure, recordSuccess };
};

const AUTH_RATE_LIMIT_CONFIG = (() => {
  const windowMs = toRateLimitInt(process.env.AUTH_RATE_WINDOW_MS, 5 * 60 * 1000);
  const maxAttempts = toRateLimitInt(process.env.AUTH_RATE_MAX_ATTEMPTS, 8);
  const banMs = toRateLimitInt(process.env.AUTH_RATE_BAN_MS, 15 * 60 * 1000);
  const pruneIntervalMs = toRateLimitInt(
    process.env.AUTH_RATE_PRUNE_MS,
    Math.max(windowMs, banMs) * 2
  );
  const staleMs = Math.max(windowMs, banMs) * 3;
  return {
    windowMs,
    maxAttempts,
    banMs,
    pruneIntervalMs,
    staleMs
  };
})();

const authRateLimiter = createAuthRateLimiter(AUTH_RATE_LIMIT_CONFIG);

// ============================================================
// PERSISTENT RATE LIMITING (NocoDB-based)
// ============================================================

const findRateLimitByIp = async (ipAddress) => {
  if (!hasCoreConfig() || !rateLimitsTableRef) {
    return null;
  }

  const candidates = buildWhereCandidates('ip_address', ipAddress);
  for (const where of candidates) {
    try {
      const data = await ncFetch(`${rateLimitsTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      console.warn('[RATE-LIMIT] findRateLimitByIp error:', toErrorMessage(error));
    }
  }
  return null;
};

const upsertRateLimit = async (ipAddress, action, attempts, firstSeen, lastSeen, bannedUntil) => {
  if (!hasCoreConfig() || !rateLimitsTableRef) {
    return null;
  }

  const now = new Date().toISOString();
  const existing = await findRateLimitByIp(ipAddress);

  if (existing) {
    const recordId = existing.Id ?? existing.id ?? existing.or;
    if (recordId) {
      try {
        return await ncFetch(`${rateLimitsTableRef}/${recordId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            action,
            attempts,
            first_seen: firstSeen,
            last_seen: lastSeen,
            banned_until: bannedUntil,
            updated_or: now
          })
        });
      } catch (error) {
        console.warn('[RATE-LIMIT] upsertRateLimit PATCH error:', toErrorMessage(error));
      }
    }
  }

  try {
    return await ncFetch(rateLimitsTableRef, {
      method: 'POST',
      body: JSON.stringify({
        or: generatePublicId(),
        ip_address: ipAddress,
        action,
        attempts,
        first_seen: firstSeen,
        last_seen: lastSeen,
        banned_until: bannedUntil,
        created_or: now,
        updated_or: now
      })
    });
  } catch (error) {
    console.warn('[RATE-LIMIT] upsertRateLimit POST error:', toErrorMessage(error));
  }
  return null;
};

const checkPersistentBan = async (ipAddress) => {
  const record = await findRateLimitByIp(ipAddress);
  if (!record || !record.banned_until) {
    return { banned: false };
  }

  const bannedUntil = new Date(record.banned_until).getTime();
  const now = Date.now();

  if (bannedUntil > now) {
    const retryAfter = Math.ceil((bannedUntil - now) / 1000);
    return { banned: true, retryAfter, bannedUntil };
  }

  return { banned: false, record };
};

const recordPersistentFailure = async (ipAddress, action) => {
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const record = await findRateLimitByIp(ipAddress);

  let attempts = 1;
  let firstSeen = nowIso;
  let bannedUntil = null;

  if (record) {
    const recordFirstSeen = new Date(record.first_seen || nowIso).getTime();
    const windowExpired = now - recordFirstSeen > AUTH_RATE_LIMIT_CONFIG.windowMs;

    if (windowExpired) {
      attempts = 1;
      firstSeen = nowIso;
    } else {
      attempts = (parseInt(record.attempts, 10) || 0) + 1;
      firstSeen = record.first_seen || nowIso;
    }

    if (attempts >= AUTH_RATE_LIMIT_CONFIG.maxAttempts) {
      bannedUntil = new Date(now + AUTH_RATE_LIMIT_CONFIG.banMs).toISOString();
      attempts = 0;
      firstSeen = nowIso;
    }
  } else if (AUTH_RATE_LIMIT_CONFIG.maxAttempts <= 1) {
    bannedUntil = new Date(now + AUTH_RATE_LIMIT_CONFIG.banMs).toISOString();
  }

  await upsertRateLimit(ipAddress, action, attempts, firstSeen, nowIso, bannedUntil);

  return {
    banTriggered: bannedUntil !== null,
    bannedUntil: bannedUntil ? new Date(bannedUntil).getTime() : null,
    remaining: bannedUntil ? 0 : Math.max(0, AUTH_RATE_LIMIT_CONFIG.maxAttempts - attempts)
  };
};

const clearPersistentRateLimit = async (ipAddress) => {
  const record = await findRateLimitByIp(ipAddress);
  if (!record) {
    return;
  }

  const recordId = record.Id ?? record.id ?? record.or;
  if (recordId) {
    try {
      await ncFetch(`${rateLimitsTableRef}/${recordId}`, { method: 'DELETE' });
    } catch (error) {
      console.warn('[RATE-LIMIT] clearPersistentRateLimit error:', toErrorMessage(error));
    }
  }
};

const escapeLikeValue = (value) =>
  value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/%/g, '\\%').replace(/_/g, '\\_');

const buildSearchWhereCandidates = (fields, value) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  const escaped = escapeLikeValue(trimmed);
  const pattern = `%${escaped}%`;
  const doubleQuoted = pattern.replace(/"/g, '\\"');
  const singleQuoted = pattern.replace(/'/g, "\\'");
  const base = fields.map((field) => `(${field},like,${pattern})`).join('~or');
  const quotedDouble = fields.map((field) => `(${field},like,"${doubleQuoted}")`).join('~or');
  const quotedSingle = fields.map((field) => `(${field},like,'${singleQuoted}')`).join('~or');
  return Array.from(new Set([base, quotedDouble, quotedSingle].filter(Boolean)));
};

const filterRecords = (list, fields, query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  return list.filter((record) => {
    const recordAny = record && typeof record === 'object' ? record : {};
    return fields.some((field) => {
      const value = recordAny[field];
      if (value === null || value === undefined) {
        return false;
      }
      return String(value).toLowerCase().includes(needle);
    });
  });
};

const searchTableRecords = async ({ tableRef, fields, query, limit, offset, sort }) => {
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    return [];
  }

  const safeLimit = Math.min(MAX_SEARCH_LIMIT, toPositiveInt(limit, 25));
  const safeOffset = toPositiveInt(offset, 0);
  const baseParams = new URLSearchParams();
  baseParams.set('limit', String(safeLimit));
  baseParams.set('offset', String(safeOffset));
  if (sort) {
    baseParams.set('sort', sort);
  }
  const whereCandidates = buildSearchWhereCandidates(fields, trimmed);
  let lastError = null;

  for (const where of whereCandidates) {
    const params = new URLSearchParams(baseParams);
    params.set('where', where);
    try {
      const data = await ncFetch(`${tableRef}?${params.toString()}`);
      const list = extractList(data);
      if (list.length > 0) {
        return list;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (lastError) {
    const fallbackSize = Math.max(safeLimit + safeOffset, FALLBACK_BATCH_SIZE);
    const fallbackParams = new URLSearchParams();
    fallbackParams.set('limit', String(fallbackSize));
    if (sort) {
      fallbackParams.set('sort', sort);
    }
    const data = await ncFetch(`${tableRef}?${fallbackParams.toString()}`);
    const list = extractList(data);
    const filtered = filterRecords(list, fields, trimmed);
    return filtered.slice(safeOffset, safeOffset + safeLimit);
  }

  return [];
};

const buildChatParticipantWhereCandidates = (userId) => {
  const senderCandidates = buildWhereCandidates('sender_id', userId);
  const receiverCandidates = buildWhereCandidates('receiver_id', userId);
  const candidates = senderCandidates.map((sender, index) => {
    const receiver = receiverCandidates[index] || receiverCandidates[0];
    return `${sender}~or${receiver}`;
  });
  return Array.from(new Set(candidates));
};

const buildChatPairWhereCandidates = (userId, otherUserId) => {
  const senderUser = buildWhereCandidates('sender_id', userId);
  const receiverUser = buildWhereCandidates('receiver_id', userId);
  const senderOther = buildWhereCandidates('sender_id', otherUserId);
  const receiverOther = buildWhereCandidates('receiver_id', otherUserId);
  const maxLen = Math.max(senderUser.length, receiverUser.length, senderOther.length, receiverOther.length);
  const candidates = [];
  for (let index = 0; index < maxLen; index += 1) {
    const senderUserClause = senderUser[index] || senderUser[0];
    const receiverUserClause = receiverUser[index] || receiverUser[0];
    const senderOtherClause = senderOther[index] || senderOther[0];
    const receiverOtherClause = receiverOther[index] || receiverOther[0];
    candidates.push(`(${senderUserClause}~and${receiverOtherClause})~or(${senderOtherClause}~and${receiverUserClause})`);
  }
  return Array.from(new Set(candidates));
};

const listChatMessages = async ({ userId, otherUserId, limit, offset }) => {
  if (!hasCoreConfig() || !chatTableRef) {
    throw new Error('Missing chat config. Check Netlify env.');
  }

  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    return [];
  }

  const safeOtherId = String(otherUserId || '').trim();
  const safeLimit = Math.min(MAX_CHAT_LIMIT, toPositiveInt(limit, 100));
  const safeOffset = toPositiveInt(offset, 0);
  const baseParams = new URLSearchParams();
  baseParams.set('limit', String(safeLimit));
  baseParams.set('offset', String(safeOffset));
  baseParams.set('sort', '-created_or');

  const whereCandidates = safeOtherId
    ? buildChatPairWhereCandidates(safeUserId, safeOtherId)
    : buildChatParticipantWhereCandidates(safeUserId);

  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of whereCandidates) {
    const params = new URLSearchParams(baseParams);
    params.set('where', where);
    try {
      const data = await ncFetch(`${chatTableRef}?${params.toString()}`);
      hadSuccessfulRequest = true;
      const list = extractList(data);
      if (list.length > 0) {
        return list;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return [];
};

const createChatMessage = async (payload) => {
  if (!hasCoreConfig() || !chatTableRef) {
    throw new Error('Missing chat config. Check Netlify env.');
  }

  const senderId = String(payload.senderId || payload.sender_id || '').trim();
  const senderUsername = String(payload.senderUsername || payload.sender_username || '').trim();
  const receiverId = String(payload.receiverId || payload.receiver_id || '').trim();
  const receiverUsername = String(payload.receiverUsername || payload.receiver_username || '').trim();
  const messageText = String(payload.messageText || payload.message_text || '').trim();

  if (!senderId || !senderUsername || !receiverId || !receiverUsername || !messageText) {
    throw new Error('Chat payload is incomplete.');
  }

  const now = new Date().toISOString();
  const chatId = generatePublicId();
  return ncFetch(chatTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: chatId,
      sender_id: senderId,
      sender_username: senderUsername,
      receiver_id: receiverId,
      receiver_username: receiverUsername,
      message_text: messageText,
      is_read: false,
      created_or: now,
      updated_or: now
    })
  });
};

const findUserByField = async (field, value) => {
  const candidates = buildWhereCandidates(field, value);
  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of candidates) {
    try {
      const data = await ncFetch(`${usersTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      hadSuccessfulRequest = true;
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return null;
};

const findUserByFieldCaseInsensitive = async (field, value) => {
  const normalized = normalizeLowerValue(value);
  if (!normalized || !usersTableRef) {
    return null;
  }

  try {
    const results = await searchTableRecords({
      tableRef: usersTableRef,
      fields: [field],
      query: normalized,
      limit: 10,
      offset: 0,
      sort: '-created_or'
    });
    const match = results.find((record) => normalizeLowerValue(record?.[field]) === normalized);
    return match || null;
  } catch (error) {
    console.warn('[AUTH] Case-insensitive lookup failed:', toErrorMessage(error));
    return null;
  }
};

const findUserById = async (userId) => {
  const trimmed = String(userId || '').trim();
  if (!trimmed) {
    return null;
  }

  let user = await findUserByField('or', trimmed);
  if (user) {
    return user;
  }

  const numericId = Number(trimmed);
  if (Number.isFinite(numericId)) {
    user = await findUserByField('Id', trimmed);
  }

  return user;
};

const findVerifiedUserByUserId = async (userId) => {
  const trimmed = String(userId || '').trim();
  if (!trimmed || !verifiedUsersTableRef) {
    return null;
  }

  const candidates = [
    ...buildWhereCandidates('userId', trimmed),
    ...buildWhereCandidates('user_id', trimmed)
  ];
  for (const where of candidates) {
    try {
      const data = await ncFetch(`${verifiedUsersTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      console.warn('[VERIFIED] findVerifiedUserByUserId error:', toErrorMessage(error));
    }
  }

  return null;
};

const isVerifiedPremiumActive = (record) => {
  if (!record || typeof record !== 'object') {
    return false;
  }
  const isApproved = record.isApproved === true
    || record.isApproved === 1
    || record.isApproved === '1'
    || record.isApproved === 'true';
  if (!isApproved) {
    return false;
  }
  const plan = normalizeLowerValue(record.plan ?? '');
  const badgeType = normalizeLowerValue(record.badgeType ?? record.badge_type ?? '');
  if (plan && plan !== 'premium') {
    return false;
  }
  if (!plan && badgeType && badgeType !== 'red') {
    return false;
  }
  const status = normalizeLowerValue(record.subscription_status ?? record.subscriptionStatus ?? record.status ?? '');
  if (status && status !== 'active') {
    return false;
  }
  const expiresAt = toTimestamp(
    record.subscription_end_at
    ?? record.subscriptionEndAt
    ?? record.subscription_expires
    ?? record.subscriptionExpires
  );
  if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
    if (expiresAt <= Date.now()) {
      return false;
    }
  }
  return true;
};

const canUsePremiumPrivacy = async (userId) => {
  const user = await findUserById(userId);
  if (isPremiumActive(user)) {
    return true;
  }
  if (!verifiedUsersTableRef) {
    return false;
  }
  const verifiedRecord = await findVerifiedUserByUserId(userId);
  return isVerifiedPremiumActive(verifiedRecord);
};

const findPostByField = async (field, value) => {
  if (!hasCoreConfig() || !postsTableRef) {
    throw new Error('Missing posts config. Check Netlify env.');
  }

  const candidates = buildWhereCandidates(field, value);
  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of candidates) {
    try {
      const data = await ncFetch(`${postsTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      hadSuccessfulRequest = true;
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return null;
};

const findPostById = async (postId) => {
  const trimmed = String(postId || '').trim();
  if (!trimmed) {
    return null;
  }

  let post = await findPostByField('or', trimmed);
  if (post) {
    return post;
  }

  const numericId = Number(trimmed);
  if (Number.isFinite(numericId)) {
    post = await findPostByField('Id', trimmed);
  }

  return post;
};

const findSocialByUserId = async (userId) => {
  const candidates = buildWhereCandidates('user_id', userId);
  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of candidates) {
    try {
      const data = await ncFetch(`${socialTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      hadSuccessfulRequest = true;
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return null;
};

const generatePublicId = () => {
  if (typeof randomUUID === 'function') {
    return randomUUID();
  }

  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

// Migrated to Argon2id. Old SHA-256 kept for migration.
const hashPasswordSha256 = (password) =>
  createHash('sha256').update(password).digest('hex');

const hashPasswordArgon2 = async (password) => {
  return await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 2 ** 16, // 64 MB
    timeCost: 3,
    parallelism: 1
  });
};

const checkUserExists = async (email) => {
  const safeEmail = String(email || '').trim().toLowerCase();
  if (!safeEmail) {
    return { exists: false };
  }
  const user = await findUserByField('email', safeEmail)
    || await findUserByFieldCaseInsensitive('email', safeEmail);
  return { exists: !!user };
};

// Check if a username is available (optionally excluding a specific user)
const checkUsernameAvailable = async (username, excludeUserId) => {
  const safeUsername = String(username || '').trim();
  if (!safeUsername) {
    return { available: false, error: 'Username is required.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { available: false, error: 'Missing server config.' };
  }

  // Find user with this username
  const existingUser = await findUserByField('username', safeUsername)
    || await findUserByFieldCaseInsensitive('username', safeUsername);

  if (!existingUser) {
    return { available: true };
  }

  // If a user exists with that username, check if it's the excluded user
  const existingUserId = String(existingUser.or || existingUser.Id || '');
  const safeExcludeId = String(excludeUserId || '').trim();

  if (safeExcludeId && existingUserId === safeExcludeId) {
    return { available: true }; // It's the same user
  }

  return { available: false };
};

// Helper to update all records in a table where a field matches a user ID
const cascadeUpdateUsername = async (tableRef, userIdField, usernameField, userId, newUsername) => {
  if (!tableRef) return 0;

  const safeUserId = String(userId || '').trim();
  const safeUsername = String(newUsername || '').trim();
  if (!safeUserId || !safeUsername) return 0;

  try {
    const candidates = buildWhereCandidates(userIdField, safeUserId);
    const processedIds = new Set();
    let updatedCount = 0;

    for (const where of candidates) {
      try {
        const params = new URLSearchParams();
        params.set('where', where);
        params.set('limit', '1000');

        const data = await ncFetch(`${tableRef}?${params.toString()}`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedIds.has(recordId)) continue;

          processedIds.add(recordId);
          try {
            await ncFetch(`${tableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({
                [usernameField]: safeUsername,
                updated_or: new Date().toISOString()
              })
            });
            updatedCount++;
          } catch (err) {
            console.warn(`[CASCADE] Failed to update ${tableRef}/${recordId}:`, toErrorMessage(err));
          }
        }
      } catch (err) {
        // Ignore individual query failures
      }
    }
    return updatedCount;
  } catch (err) {
    console.warn(`[CASCADE] Failed to query ${tableRef}:`, toErrorMessage(err));
    return 0;
  }
};

// Helper to update username in follow table (has both follower and following fields)
const cascadeUpdateFollowUsername = async (userId, newUsername) => {
  if (!followsTableRef) return { follower: 0, following: 0 };

  const safeUserId = String(userId || '').trim();
  const safeUsername = String(newUsername || '').trim();
  if (!safeUserId || !safeUsername) return { follower: 0, following: 0 };

  let followerCount = 0;
  let followingCount = 0;

  try {
    // Update where user is the follower
    const followerCandidates = buildWhereCandidates('follower_id', safeUserId);
    const processedFollowerIds = new Set();

    for (const where of followerCandidates) {
      try {
        const data = await ncFetch(`${followsTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedFollowerIds.has(recordId)) continue;
          processedFollowerIds.add(recordId);

          try {
            await ncFetch(`${followsTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ follower_username: safeUsername, updated_or: new Date().toISOString() })
            });
            followerCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update follower record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }

    // Update where user is following
    const followingCandidates = buildWhereCandidates('following_id', safeUserId);
    const processedFollowingIds = new Set();

    for (const where of followingCandidates) {
      try {
        const data = await ncFetch(`${followsTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedFollowingIds.has(recordId)) continue;
          processedFollowingIds.add(recordId);

          try {
            await ncFetch(`${followsTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ following_username: safeUsername, updated_or: new Date().toISOString() })
            });
            followingCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update following record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }

  } catch (err) {
    console.warn('[CASCADE] Failed to update follows:', toErrorMessage(err));
  }

  return { follower: followerCount, following: followingCount };
};

// Helper to update username in chat table (has sender and receiver fields)
const cascadeUpdateChatUsername = async (userId, newUsername) => {
  if (!chatTableRef) return { sender: 0, receiver: 0 };

  const safeUserId = String(userId || '').trim();
  const safeUsername = String(newUsername || '').trim();
  if (!safeUserId || !safeUsername) return { sender: 0, receiver: 0 };

  let senderCount = 0;
  let receiverCount = 0;

  try {
    // Sender records
    const senderCandidates = buildWhereCandidates('sender_id', safeUserId);
    const processedSenderIds = new Set();

    for (const where of senderCandidates) {
      try {
        const data = await ncFetch(`${chatTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedSenderIds.has(recordId)) continue;
          processedSenderIds.add(recordId);

          try {
            await ncFetch(`${chatTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ sender_username: safeUsername, updated_or: new Date().toISOString() })
            });
            senderCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update sender record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }

    // Receiver records
    const receiverCandidates = buildWhereCandidates('receiver_id', safeUserId);
    const processedReceiverIds = new Set();

    for (const where of receiverCandidates) {
      try {
        const data = await ncFetch(`${chatTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedReceiverIds.has(recordId)) continue;
          processedReceiverIds.add(recordId);

          try {
            await ncFetch(`${chatTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ receiver_username: safeUsername, updated_or: new Date().toISOString() })
            });
            receiverCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update receiver record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }
  } catch (err) {
    console.warn('[CASCADE] Failed to update chats:', toErrorMessage(err));
  }

  return { sender: senderCount, receiver: receiverCount };
};

// Helper to update username in repost highlights table (has reposter and target fields)
const cascadeUpdateRepostUsername = async (userId, newUsername) => {
  if (!repostHighlightsTableRef) return { reposter: 0, target: 0 };

  const safeUserId = String(userId || '').trim();
  const safeUsername = String(newUsername || '').trim();
  if (!safeUserId || !safeUsername) return { reposter: 0, target: 0 };

  let reposterCount = 0;
  let targetCount = 0;

  try {
    // Reposter records
    const reposterCandidates = buildWhereCandidates('reposter_id', safeUserId);
    const processedReposterIds = new Set();

    for (const where of reposterCandidates) {
      try {
        const data = await ncFetch(`${repostHighlightsTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedReposterIds.has(recordId)) continue;
          processedReposterIds.add(recordId);

          try {
            await ncFetch(`${repostHighlightsTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ reposter_username: safeUsername, updated_or: new Date().toISOString() })
            });
            reposterCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update reposter record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }

    // Target records
    const targetCandidates = buildWhereCandidates('target_user_id', safeUserId);
    const processedTargetIds = new Set();

    for (const where of targetCandidates) {
      try {
        const data = await ncFetch(`${repostHighlightsTableRef}?where=${encodeURIComponent(where)}&limit=1000`);
        const records = extractList(data);

        for (const record of records) {
          const recordId = record.Id ?? record.id ?? record.or;
          if (!recordId || processedTargetIds.has(recordId)) continue;
          processedTargetIds.add(recordId);

          try {
            await ncFetch(`${repostHighlightsTableRef}/${recordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ target_username: safeUsername, updated_or: new Date().toISOString() })
            });
            targetCount++;
          } catch (err) {
            console.warn('[CASCADE] Failed to update target record:', toErrorMessage(err));
          }
        }
      } catch (err) { }
    }

  } catch (err) {
    console.warn('[CASCADE] Failed to update reposts:', toErrorMessage(err));
  }

  return { reposter: reposterCount, target: targetCount };
};

// Update user's display name and username with cascade to all related tables
const updateUserDisplayName = async (payload) => {
  const userId = String(payload.userId || '').trim();
  const newFullName = String(payload.newFullName || '').trim();
  const newUsername = String(payload.newUsername || '').trim();

  if (!userId) {
    return { ok: false, error: 'User ID is required.' };
  }

  if (!newFullName || !newUsername) {
    return { ok: false, error: 'Display name and username are required.' };
  }

  // Validate username format (alphanumeric, underscore, no spaces)
  if (!/^[a-zA-Z0-9_]+$/.test(newUsername)) {
    return { ok: false, error: 'Username can only contain letters, numbers, and underscores.' };
  }

  if (newUsername.length < 3 || newUsername.length > 30) {
    return { ok: false, error: 'Username must be between 3 and 30 characters.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { ok: false, error: 'Missing server config. Check Netlify env.' };
  }

  // Find the user
  const user = await findUserById(userId);
  if (!user) {
    return { ok: false, error: 'User not found.' };
  }

  const userRecordId = user.Id ?? user.id ?? user.or;
  if (!userRecordId) {
    return { ok: false, error: 'User record ID not found.' };
  }

  // Check username availability (excluding current user)
  const availabilityCheck = await checkUsernameAvailable(newUsername, userId);
  if (!availabilityCheck.available) {
    return { ok: false, error: 'This username is already taken.' };
  }

  // Update user record
  const now = new Date().toISOString();
  try {
    await ncFetch(`${usersTableRef}/${userRecordId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        full_name: newFullName,
        username: newUsername,
        updated_or: now
      })
    });
  } catch (err) {
    console.error('[CHANGE-NAME] Failed to update user:', toErrorMessage(err));
    return { ok: false, error: 'Failed to update user record.' };
  }

  // Cascade update to all related tables (run in parallel for performance)
  const cascadeResults = await Promise.all([
    cascadeUpdateUsername(postsTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateUsername(commentsTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateUsername(likesTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateUsername(socialTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateUsername(privacyTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateUsername(commentRepliesTableRef, 'user_id', 'username', userId, newUsername),
    cascadeUpdateFollowUsername(userId, newUsername),
    cascadeUpdateChatUsername(userId, newUsername),
    cascadeUpdateRepostUsername(userId, newUsername)
  ]);

  console.log('[CHANGE-NAME] Cascade update complete:', {
    posts: cascadeResults[0],
    comments: cascadeResults[1],
    likes: cascadeResults[2],
    social: cascadeResults[3],
    privacy: cascadeResults[4],
    commentReplies: cascadeResults[5],
    follows: cascadeResults[6],
    chats: cascadeResults[7],
    reposts: cascadeResults[8]
  });

  // Return updated user
  const updatedUser = await findUserById(userId);
  return { ok: true, user: stripSensitiveUser(updatedUser || user) };
};

const registerUser = async (payload) => {
  const fullName = payload.fullName.trim();
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;
  const provider = normalizeAuthProvider(payload.provider);

  if (!fullName || !username || !email || !password) {
    return { ok: false, error: 'Complete all fields to register.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { ok: false, error: 'Missing server config. Check Netlify env.' };
  }

  const existingByUsername = await findUserByField('username', username)
    || await findUserByFieldCaseInsensitive('username', username);
  if (existingByUsername) {
    return { ok: false, error: 'This username is already taken.' };
  }

  const existingByEmail = await findUserByField('email', email)
    || await findUserByFieldCaseInsensitive('email', email);
  if (existingByEmail) {
    return { ok: false, error: 'This email is already registered.' };
  }

  const now = new Date().toISOString();
  const userId = generatePublicId();
  const passwordHash = provider === 'password'
    ? await hashPasswordArgon2(password)
    : `oauth:${provider}`;
  const user = await ncFetch(usersTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: userId,
      full_name: fullName,
      username,
      email,
      password_hash: passwordHash,
      created_or: now,
      updated_or: now
    })
  });

  return { ok: true, user };
};

const loginUser = async (payload) => {
  const identifier = payload.identifier.trim();
  const password = payload.password;

  if (!identifier || !password) {
    return { ok: false, error: 'Enter your username or email and password.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { ok: false, error: 'Missing server config. Check Netlify env.' };
  }

  const looksLikeEmail = identifier.includes('@');
  const normalizedIdentifier = looksLikeEmail ? identifier.toLowerCase() : identifier;
  let user = null;

  if (looksLikeEmail) {
    user = await findUserByField('email', normalizedIdentifier);
    if (!user && normalizedIdentifier !== identifier) {
      user = await findUserByField('email', identifier);
    }
    if (!user) {
      user = await findUserByFieldCaseInsensitive('email', normalizedIdentifier);
    }
  } else {
    user = await findUserByField('username', identifier);
    if (!user && identifier.toLowerCase() !== identifier) {
      user = await findUserByField('username', identifier.toLowerCase());
    }
    if (!user) {
      user = await findUserByFieldCaseInsensitive('username', identifier);
    }
  }

  if (!user && !looksLikeEmail) {
    user = await findUserByField('email', identifier.toLowerCase());
  }

  if (!user) {
    return { ok: false, error: 'Account not found.' };
  }

  const accountProvider = getUserAuthProvider(user);
  if (accountProvider !== 'password') {
    return {
      ok: false,
      error: buildProviderMismatchError(accountProvider)
    };
  }

  const storedHash = String(user.password_hash || '').trim();
  if (!storedHash) {
    return { ok: false, error: 'Password is not set for this account.' };
  }

  // 1. Try Argon2 verify
  let isValid = false;
  let needsMigration = false;

  try {
    if (storedHash.startsWith('$argon2')) {
      isValid = await argon2.verify(storedHash, password);
    }
  } catch (e) {
    console.warn('[AUTH] Argon2 verification error:', e);
  }

  // 2. Fallback to SHA-256 (Migration Strategy)
  if (!isValid && !storedHash.startsWith('$argon2')) {
    const legacyHash = hashPasswordSha256(password);
    if (legacyHash === storedHash) {
      isValid = true;
      needsMigration = true;
    }
  }

  if (!isValid) {
    return { ok: false, error: 'Invalid password.' };
  }

  // 3. Migrate to Argon2id if using old hash
  if (needsMigration) {
    try {
      const newHash = await hashPasswordArgon2(password);
      const now = new Date().toISOString();
      // user.Id might be capitalized or lower based on NocoDB versions/metadata
      const userRecordId = user.Id ?? user.id ?? user.or;

      if (userRecordId) {
        await ncFetch(`${usersTableRef}/${userRecordId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            password_hash: newHash,
            updated_or: now
          })
        });
        console.log(`[AUTH] Migrated password for user ${userRecordId} to Argon2id`);
      }
    } catch (e) {
      console.warn('[AUTH] Password migration failed during login:', e);
      // Proceed with login anyway
    }
  }

  return { ok: true, user };
};

const verifyAccount = async (payload) => {
  const username = String(payload.username || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  const allowEmailOnly = payload.allowEmailOnly === true || payload.allowEmailOnly === 'true';
  const requestedProvider = payload.provider ? normalizeAuthProvider(payload.provider) : '';

  if ((!username || !email) && !allowEmailOnly) {
    return { ok: false, error: 'Enter your username and email.' };
  }

  if (!email) {
    return { ok: false, error: 'Enter your email.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { ok: false, error: 'Missing server config. Check Netlify env.' };
  }

  let user = username
    ? await findUserByField('username', username)
    : null;
  if (!user && username) {
    user = await findUserByFieldCaseInsensitive('username', username);
  }
  if (user) {
    const storedEmail = String(user.email || '').trim().toLowerCase();
    if (storedEmail && storedEmail === email) {
      const accountProvider = getUserAuthProvider(user);
      if (requestedProvider && accountProvider !== requestedProvider) {
        return {
          ok: false,
          error: buildProviderMismatchError(accountProvider)
        };
      }
      return { ok: true, user };
    }
    return { ok: false, error: 'Account not found.' };
  }

  user = await findUserByField('email', email)
    || await findUserByFieldCaseInsensitive('email', email);
  if (user) {
    const storedUsername = String(user.username || '').trim().toLowerCase();
    if (allowEmailOnly || !username) {
      const accountProvider = getUserAuthProvider(user);
      if (requestedProvider && accountProvider !== requestedProvider) {
        // Fix: Self-heal google/github logins that are mistakenly marked as password
        if ((requestedProvider === 'google' || requestedProvider === 'github') && accountProvider === 'password') {
          try {
            const now = new Date().toISOString();
            const userRecordId = user.Id ?? user.id ?? user.or;
            const newHash = `oauth:${requestedProvider}`;
            // Async update
            ncFetch(`${usersTableRef}/${userRecordId}`, {
              method: 'PATCH',
              body: JSON.stringify({ password_hash: newHash, updated_or: now })
            }).catch(e => console.warn('[AUTH] Migration warn:', e));

            return { ok: true, user: { ...user, password_hash: newHash } };
          } catch (err) { }
        }
        return {
          ok: false,
          error: buildProviderMismatchError(accountProvider)
        };
      }
      return { ok: true, user };
    }
    if (storedUsername && storedUsername === username.toLowerCase()) {
      const accountProvider = getUserAuthProvider(user);
      if (requestedProvider && accountProvider !== requestedProvider) {
        return {
          ok: false,
          error: buildProviderMismatchError(accountProvider)
        };
      }
      return { ok: true, user };
    }
  }

  return { ok: false, error: 'Account not found.' };
};

const updateAccount = async (payload) => {
  const userId = String(payload.userId || '').trim();
  const nextUsername = String(payload.username || '').trim();
  const nextEmail = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  if (!userId || !nextUsername || !nextEmail || !password) {
    return { ok: false, error: 'Complete all fields to update your account.' };
  }

  if (!hasCoreConfig() || !usersTableRef) {
    return { ok: false, error: 'Missing server config. Check Netlify env.' };
  }

  const user = await findUserById(userId);
  if (!user) {
    return { ok: false, error: 'Account not found.' };
  }

  const userRecordId = user.Id ?? user.id ?? user.or;
  if (!userRecordId) {
    return { ok: false, error: 'Missing user record id.' };
  }

  const currentUsername = String(user.username || '').trim();
  const currentEmail = String(user.email || '').trim().toLowerCase();

  if (nextUsername && nextUsername !== currentUsername) {
    const existingByUsername = await findUserByField('username', nextUsername);
    if (existingByUsername) {
      const existingId = existingByUsername.Id ?? existingByUsername.id ?? existingByUsername.or;
      if (String(existingId) !== String(userRecordId)) {
        return { ok: false, error: 'This username is already taken.' };
      }
    }
  }

  if (nextEmail && nextEmail !== currentEmail) {
    const existingByEmail = await findUserByField('email', nextEmail);
    if (existingByEmail) {
      const existingId = existingByEmail.Id ?? existingByEmail.id ?? existingByEmail.or;
      if (String(existingId) !== String(userRecordId)) {
        return { ok: false, error: 'This email is already registered.' };
      }
    }
  }

  const now = new Date().toISOString();
  const passwordHash = await hashPasswordArgon2(password);
  const updatedUser = await ncFetch(`${usersTableRef}/${userRecordId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      username: nextUsername,
      email: nextEmail,
      password_hash: passwordHash,
      updated_or: now
    })
  });

  return { ok: true, user: updatedUser };
};

const listPosts = async (viewerId, options = {}) => {
  if (!hasCoreConfig() || !postsTableRef) {
    throw new Error('Missing posts config. Check Netlify env.');
  }

  const safeLimit = Math.max(1, Math.min(toPositiveInt(options.limit, DEFAULT_FEED_LIMIT), DEFAULT_FEED_LIMIT));
  const safeOffset = Math.max(0, toPositiveInt(options.offset, 0));
  const authorId = normalizeValue(options.authorId || options.userId);
  const requestedFields = Array.isArray(options.fields)
    ? options.fields
    : parseFieldsParam(options.fields);
  const defaultFields = [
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

  const params = new URLSearchParams();
  if (authorId) {
    params.set('where', buildIdWhere('user_id', authorId));
  }
  params.set('limit', String(safeLimit));
  params.set('offset', String(safeOffset));
  params.set('sort', '-created_or');
  params.set('fields', buildFieldsParam(defaultFields, requestedFields));

  const data = await ncFetch(`${postsTableRef}?${params.toString()}`);
  const allPosts = extractList(data);
  const safeViewerId = String(viewerId || '').trim();

  // If no viewer, show only public posts
  if (!safeViewerId) {
    const publicPosts = allPosts.filter(p => !normalizeBooleanFlag(p.is_private));
    return attachPremiumFlagsToPosts(publicPosts);
  }

  // Optimization: Fetch all follows for viewer once
  // In a real large-scale app, this would be a specific query or cached
  const allFollows = await listFollows();
  const followingIds = new Set(
    allFollows
      .filter(f => String(f.follower_id) === safeViewerId)
      .map(f => String(f.following_id))
  );

  const visiblePosts = allPosts.filter(post => {
    // 1. If public, show it
    if (!normalizeBooleanFlag(post.is_private)) return true;

    // 2. If it's my own post, show it
    const postOwnerId = String(post.user_id || '');
    if (postOwnerId === safeViewerId) return true;

    // 3. If I follow the owner, show it
    if (followingIds.has(postOwnerId)) return true;

    // Otherwise hide
    return false;
  });

  return attachPremiumFlagsToPosts(visiblePosts);
};

const buildCountsByPostId = (records = [], { viewerId } = {}) => {
  const counts = {};
  const likedPostIds = new Set();
  const viewerLikeIds = {};
  const safeViewerId = normalizeValue(viewerId);

  records.forEach((record) => {
    const postId = normalizeValue(record.post_id ?? record.postId);
    if (!postId) {
      return;
    }

    counts[postId] = (counts[postId] || 0) + 1;

    if (safeViewerId) {
      const userId = normalizeValue(record.user_id ?? record.userId);
      if (userId && userId === safeViewerId) {
        likedPostIds.add(postId);
        if (!viewerLikeIds[postId]) {
          viewerLikeIds[postId] = record.Id || record.or || '';
        }
      }
    }
  });

  return {
    counts,
    likedPostIds: Array.from(likedPostIds),
    viewerLikeIds
  };
};

const isMissingFieldError = (error) => {
  const message = toErrorMessage(error).toLowerCase();
  if (message.includes('not found')) {
    return message.includes('field') || message.includes('column') || message.includes('alias');
  }
  return false;
};

const fetchRecordsByPostIds = async ({ tableRef, postIds, fieldCandidates }) => {
  let lastError;
  const BATCH_SIZE = 25;
  const chunks = [];
  for (let i = 0; i < postIds.length; i += BATCH_SIZE) {
    chunks.push(postIds.slice(i, i + BATCH_SIZE));
  }

  for (const field of fieldCandidates) {
    try {
      const results = await Promise.all(
        chunks.map(chunk =>
          fetchAllTableRecords({
            tableRef,
            where: buildIdsWhere(field, chunk)
          })
        )
      );
      return results.flat();
    } catch (error) {
      lastError = error;
      if (!isMissingFieldError(error)) {
        throw error;
      }
    }
  }
  if (lastError) {
    throw lastError;
  }
  return [];
};

const listLikeSummaries = async ({ postIds, viewerId }) => {
  if (!hasCoreConfig() || !likesTableRef) {
    throw new Error('Missing likes config. Check Netlify env.');
  }

  const safePostIds = Array.isArray(postIds) ? postIds.filter(Boolean) : [];
  if (safePostIds.length === 0) {
    return { counts: {}, likedPostIds: [] };
  }

  const records = await fetchRecordsByPostIds({
    tableRef: likesTableRef,
    postIds: safePostIds,
    fieldCandidates: ['post_id', 'postId']
  });
  return buildCountsByPostId(records, { viewerId });
};

const listCommentCounts = async ({ postIds }) => {
  if (!hasCoreConfig() || !commentsTableRef) {
    throw new Error('Missing comments config. Check Netlify env.');
  }

  const safePostIds = Array.isArray(postIds) ? postIds.filter(Boolean) : [];
  if (safePostIds.length === 0) {
    return { counts: {} };
  }

  const records = await fetchRecordsByPostIds({
    tableRef: commentsTableRef,
    postIds: safePostIds,
    fieldCandidates: ['post_id', 'postId']
  });
  const counts = {};
  records.forEach((record) => {
    const postId = normalizeValue(record.post_id ?? record.postId);
    if (!postId) {
      return;
    }
    counts[postId] = (counts[postId] || 0) + 1;
  });
  return { counts };
};

const createPost = async (payload) => {
  console.log('[CREATE-POST] Incoming Body:', JSON.stringify(payload, null, 2));

  if (!hasCoreConfig() || !postsTableRef) {
    throw new Error('Missing posts config. Check Netlify env.');
  }

  const now = new Date().toISOString();
  const postId = generatePublicId();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const content = String(payload.content || '').trim();
  const categorySlug = String(payload.categorySlug || '').trim();

  if (!userId || !username || !content || !categorySlug) {
    throw new Error('Post payload is incomplete. Required: userId, username, content, categorySlug.');
  }

  let user = null;
  try {
    user = await findUserById(userId);
  } catch (err) {
    console.warn('[CREATE-POST] Failed to find user:', err);
  }

  if (!user) {
    throw createHttpError(404, 'User not found.');
  }

  const premiumActive = isPremiumActive(user);
  const postBodyLength = getPostBodyText(content).length;
  const postLimit = premiumActive ? POST_LIMIT_PREMIUM : POST_LIMIT_STANDARD;

  console.log(`[CREATE-POST] Length Check: ${postBodyLength} / ${postLimit} (Premium: ${premiumActive})`);

  // if (postBodyLength > postLimit) {
  //   const tierLabel = premiumActive ? 'Premium' : 'standard';
  //   throw createHttpError(400, `Post exceeds ${tierLabel} limit of ${postLimit} characters.`);
  // }

  // Check privacy setting
  let isPrivate = false;
  try {
    const privacyRecord = await getPrivacyByUserId(userId);
    if (privacyRecord) {
      isPrivate = privacyRecord.is_private === true ||
        privacyRecord.is_private === 1 ||
        privacyRecord.is_private === '1' ||
        privacyRecord.is_private === 'true';
    }
  } catch (err) {
    console.warn('[CREATE-POST] Failed to check privacy:', err);
  }

  try {
    const record = await ncFetch(postsTableRef, {
      method: 'POST',
      body: JSON.stringify({
        or: postId,
        user_id: userId,
        username,
        content,
        category_slug: categorySlug,
        is_private: isPrivate,
        created_or: now,
        updated_or: now
      })
    });
    return { ...record, premium_active: premiumActive };
  } catch (error) {
    console.error('[CREATE-POST] NocoDB Create Error:', toErrorMessage(error));
    if (error.response) {
      // If ncFetch throws an error with response (it might not, depending on implementation)
      // But we can try to log more if available or just rethrow
    }
    throw error;
  }
};

const listLikes = async ({ postIds, userId, limit, offset } = {}) => {
  if (!hasCoreConfig() || !likesTableRef) {
    throw new Error('Missing likes config. Check Netlify env.');
  }

  const safeLimit = Math.max(0, toPositiveInt(limit, 1000));
  const safeOffset = Math.max(0, toPositiveInt(offset, 0));
  const safePostIds = Array.isArray(postIds) ? postIds.filter(Boolean) : [];
  const safeUserId = normalizeValue(userId);

  const params = new URLSearchParams();
  if (safePostIds.length > 0) {
    params.set('where', buildIdsWhere('post_id', safePostIds));
  } else if (safeUserId) {
    params.set('where', buildIdWhere('user_id', safeUserId));
  }
  params.set('limit', String(safeLimit));
  params.set('offset', String(safeOffset));

  const data = await ncFetch(`${likesTableRef}?${params.toString()}`);
  return extractList(data);
};

const createLike = async (payload) => {
  if (!hasCoreConfig() || !likesTableRef) {
    throw new Error('Missing likes config. Check Netlify env.');
  }

  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const likedAt = new Date(payload.likedAt || Date.now());

  if (!postId || !userId || !username) {
    throw new Error('Like payload is incomplete.');
  }

  if (Number.isNaN(likedAt.getTime())) {
    throw new Error('Like timestamp is invalid.');
  }

  const likeId = generatePublicId();
  const pad = (value) => String(value).padStart(2, '0');
  const buildPayload = (useIso) => {
    if (useIso) {
      const iso = likedAt.toISOString();
      return {
        or: likeId,
        post_id: postId,
        user_id: userId,
        username,
        liked_date: iso,
        liked_time: iso
      };
    }

    const likedDate = `${likedAt.getFullYear()}-${pad(likedAt.getMonth() + 1)}-${pad(likedAt.getDate())}`;
    const likedTime = `${pad(likedAt.getHours())}:${pad(likedAt.getMinutes())}:${pad(likedAt.getSeconds())}`;
    return {
      or: likeId,
      post_id: postId,
      user_id: userId,
      username,
      liked_date: likedDate,
      liked_time: likedTime
    };
  };

  try {
    return await ncFetch(likesTableRef, {
      method: 'POST',
      body: JSON.stringify(buildPayload(false))
    });
  } catch (error) {
    const message = toErrorMessage(error).toLowerCase();
    if (message.includes('date / time value is invalid') || message.includes('date/time value is invalid') || message.includes('invalid date')) {
      return ncFetch(likesTableRef, {
        method: 'POST',
        body: JSON.stringify(buildPayload(true))
      });
    }
    throw error;
  }
};

const deleteLike = async (likeId) => {
  if (!hasCoreConfig() || !likesTableRef) {
    throw new Error('Missing likes config. Check Netlify env.');
  }

  return await ncFetch(`${likesTableRef}/${likeId}`, { method: 'DELETE' });
};

const buildFollowPairWhereCandidates = (followerId, followingId) => {
  const followerCandidates = buildWhereCandidates('follower_id', followerId);
  const followingCandidates = buildWhereCandidates('following_id', followingId);
  const maxLen = Math.max(followerCandidates.length, followingCandidates.length);
  const candidates = [];

  for (let index = 0; index < maxLen; index += 1) {
    const followerClause = followerCandidates[index] || followerCandidates[0];
    const followingClause = followingCandidates[index] || followingCandidates[0];
    candidates.push(`${followerClause}~and${followingClause}`);
  }

  return Array.from(new Set(candidates));
};

const findFollowByPair = async (followerId, followingId) => {
  if (!hasCoreConfig() || !followsTableRef) {
    throw new Error('Missing follows config. Check Netlify env.');
  }

  const safeFollowerId = String(followerId || '').trim();
  const safeFollowingId = String(followingId || '').trim();
  if (!safeFollowerId || !safeFollowingId) {
    return null;
  }

  const whereCandidates = buildFollowPairWhereCandidates(safeFollowerId, safeFollowingId);
  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of whereCandidates) {
    try {
      const data = await ncFetch(`${followsTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      hadSuccessfulRequest = true;
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return null;
};

const listFollows = async () => {
  if (!hasCoreConfig() || !followsTableRef) {
    throw new Error('Missing follows config. Check Netlify env.');
  }

  const data = await ncFetch(`${followsTableRef}?limit=1000`);
  return extractList(data);
};

const createFollow = async (payload) => {
  if (!hasCoreConfig() || !followsTableRef) {
    throw new Error('Missing follows config. Check Netlify env.');
  }

  const followerId = String(payload.followerId || payload.follower_id || '').trim();
  const followerUsername = String(payload.followerUsername || payload.follower_username || '').trim();
  const followingId = String(payload.followingId || payload.following_id || '').trim();
  const followingUsername = String(payload.followingUsername || payload.following_username || '').trim();

  if (!followerId || !followerUsername || !followingId || !followingUsername) {
    throw new Error('Follow payload is incomplete.');
  }

  if (followerId === followingId) {
    throw new Error('Cannot follow yourself.');
  }

  const existing = await findFollowByPair(followerId, followingId);
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const followId = generatePublicId();
  return ncFetch(followsTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: followId,
      follower_id: followerId,
      follower_username: followerUsername,
      following_id: followingId,
      following_username: followingUsername,
      created_or: now,
      updated_or: now
    })
  });
};

const deleteFollow = async (followId) => {
  if (!hasCoreConfig() || !followsTableRef) {
    throw new Error('Missing follows config. Check Netlify env.');
  }

  await ncFetch(`${followsTableRef}/${followId}`, { method: 'DELETE' });
};

// ============================================================
// PRIVACY FUNCTIONS
// ============================================================

const findPrivacyByUserId = async (userId) => {
  const trimmed = String(userId || '').trim();
  if (!trimmed || !privacyTableRef) {
    return null;
  }

  const candidates = buildWhereCandidates('user_id', trimmed);
  for (const where of candidates) {
    try {
      const data = await ncFetch(`${privacyTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      console.warn('[PRIVACY] findPrivacyByUserId error:', toErrorMessage(error));
    }
  }
  return null;
};

const getPrivacyByUserId = async (userId) => {
  const trimmed = String(userId || '').trim();
  if (!trimmed) {
    return null;
  }

  const record = await findPrivacyByUserId(trimmed);
  if (!record) {
    return null;
  }

  try {
    const allowed = await canUsePremiumPrivacy(trimmed);
    if (!allowed) {
      return { ...record, is_private: false };
    }
  } catch (error) {
    console.warn('[PRIVACY] Failed to validate premium status:', toErrorMessage(error));
  }

  return record;
};

/**
 * List all privacy settings and return a map of userId -> isPrivate
 * This is used to filter posts from private accounts in the feed
 */
const listAllPrivacy = async () => {
  if (!hasCoreConfig() || !privacyTableRef) {
    return {};
  }

  try {
    let premiumUserIds = null;
    try {
      const verifiedUsers = await listVerifiedUsers();
      premiumUserIds = new Set();
      verifiedUsers.forEach((record) => {
        const userId = String(record.userId || record.user_id || '').trim();
        if (!userId) {
          return;
        }
        if (isVerifiedPremiumActive(record)) {
          premiumUserIds.add(userId);
        }
      });
    } catch (error) {
      console.warn('[PRIVACY] Failed to load verified premium users:', toErrorMessage(error));
    }

    const data = await ncFetch(`${privacyTableRef}?limit=1000`);
    const list = extractList(data);

    const privacyMap = {};
    for (const record of list) {
      const userId = String(record.user_id || '').trim();
      if (!userId) continue;

      // Normalize is_private to boolean
      const isPrivate = record.is_private === true ||
        record.is_private === 1 ||
        record.is_private === '1' ||
        record.is_private === 'true';

      privacyMap[userId] = premiumUserIds ? (isPrivate && premiumUserIds.has(userId)) : isPrivate;
    }

    return privacyMap;
  } catch (error) {
    console.warn('[PRIVACY] listAllPrivacy error:', toErrorMessage(error));
    return {};
  }
};

const upsertPrivacy = async (payload) => {
  if (!hasCoreConfig() || !privacyTableRef) {
    throw new Error('Missing privacy config. Check Netlify env.');
  }

  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const isPrivate = Boolean(payload.isPrivate);

  if (!userId || !username) {
    throw new Error('Privacy payload is incomplete.');
  }
  if (isPrivate) {
    const allowed = await canUsePremiumPrivacy(userId);
    if (!allowed) {
      throw createHttpError(403, 'Premium required to enable private profile.');
    }
  }

  const now = new Date().toISOString();
  const existing = await findPrivacyByUserId(userId);

  // 1. Update Privacy Record
  let finalRecord;
  if (existing) {
    const recordId = existing.Id ?? existing.id ?? existing.or;
    if (recordId) {
      finalRecord = await ncFetch(`${privacyTableRef}/${recordId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          is_private: isPrivate,
          updated_or: now
        })
      });
    }
  } else {
    const privacyId = generatePublicId();
    finalRecord = await ncFetch(privacyTableRef, {
      method: 'POST',
      body: JSON.stringify({
        or: privacyId,
        user_id: userId,
        username,
        is_private: isPrivate,
        created_or: now,
        updated_or: now
      })
    });
  }

  // 2. Propagation: Update all posts by this user
  // This ensures "history is rewritten" based on current privacy setting
  try {
    // Fetch all posts by user (pagination might be needed for huge accounts, handling 100 for now or iterating)
    // Using listRecordsByPostId logic but adapted for user_id
    const userPosts = [];
    let offset = 0;
    while (true) {
      const p = new URLSearchParams();
      p.set('where', `(user_id,eq,${userId})`);
      p.set('limit', '100');
      p.set('offset', String(offset));

      const d = await ncFetch(`${postsTableRef}?${p.toString()}`);
      const l = extractList(d);
      userPosts.push(...l);
      if (l.length < 100) break;
      offset += 100;
    }

    const updateTasks = userPosts.map(post => {
      const pId = post.Id || post.id || post.or;
      if (!pId) return null;
      // Only update if value is different to save API calls
      const currentVal = post.is_private === true || post.is_private === 1 || post.is_private === 'true';
      if (currentVal === isPrivate) return null;

      return ncFetch(`${postsTableRef}/${pId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          is_private: isPrivate,
          updated_or: now
        })
      });
    }).filter(Boolean);

    if (updateTasks.length > 0) {
      await Promise.allSettled(updateTasks);
      console.log(`[PRIVACY] Updated ${updateTasks.length} posts for user ${userId} to is_private=${isPrivate}`);
    }

  } catch (err) {
    console.error('[PRIVACY] Failed to propagate privacy to posts:', err);
    // We don't fail the request, just log it. The user status is updated.
  }

  return finalRecord;
};

const checkFollowRelation = async (viewerId, targetUserId) => {
  const safeViewerId = String(viewerId || '').trim();
  const safeTargetId = String(targetUserId || '').trim();

  if (!safeViewerId || !safeTargetId) {
    return false;
  }

  if (safeViewerId === safeTargetId) {
    return true; // User always has access to own profile
  }

  if (!hasCoreConfig() || !followsTableRef) {
    return false;
  }

  const candidates = buildFollowPairWhereCandidates(safeViewerId, safeTargetId);
  for (const where of candidates) {
    try {
      const data = await ncFetch(`${followsTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      const list = extractList(data);
      if (list.length > 0) {
        return true;
      }
    } catch (error) {
      console.warn('[PRIVACY] checkFollowRelation error:', toErrorMessage(error));
    }
  }
  return false;
};

const pad2 = (value) => String(value).padStart(2, '0');

const getDayKey = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const normalizeValue = (value) => String(value || '').trim();
const normalizeLower = (value) => normalizeValue(value).toLowerCase();
const normalizeBooleanFlag = (value) => {
  if (value === true) return true;
  if (value === false || value == null) return false;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  return false;
};

const buildRepostHighlightWhereCandidates = ({ postId, reposterId, targetUserId, highlightDay }) => {
  const clauses = [];

  if (postId) {
    clauses.push(buildWhereCandidates('post_id', postId));
  }
  if (reposterId) {
    clauses.push(buildWhereCandidates('reposter_id', reposterId));
  }
  if (targetUserId) {
    clauses.push(buildWhereCandidates('target_user_id', targetUserId));
  }
  if (highlightDay) {
    clauses.push(buildWhereCandidates('highlight_day', highlightDay));
  }

  if (clauses.length === 0) {
    return [''];
  }

  const maxLen = Math.max(...clauses.map((list) => list.length));
  const candidates = [];

  for (let index = 0; index < maxLen; index += 1) {
    const parts = clauses.map((list) => list[index] || list[0]);
    candidates.push(parts.join('~and'));
  }

  return Array.from(new Set(candidates));
};

const listRepostHighlights = async ({
  postId,
  reposterId,
  targetUserId,
  highlightDay,
  limit,
  offset
} = {}) => {
  if (!hasCoreConfig() || !repostHighlightsTableRef) {
    throw new Error('Missing repost highlights config. Check Netlify env.');
  }

  const safeLimit = Math.min(1000, toPositiveInt(limit, 500));
  const safeOffset = toPositiveInt(offset, 0);
  const baseParams = new URLSearchParams();
  baseParams.set('limit', String(safeLimit));
  baseParams.set('offset', String(safeOffset));

  const whereCandidates = buildRepostHighlightWhereCandidates({
    postId: normalizeValue(postId),
    reposterId: normalizeValue(reposterId),
    targetUserId: normalizeValue(targetUserId),
    highlightDay: normalizeValue(highlightDay)
  });

  let lastError = null;
  let hadSuccessfulRequest = false;

  for (const where of whereCandidates) {
    const params = new URLSearchParams(baseParams);
    if (where) {
      params.set('where', where);
    }
    try {
      const data = await ncFetch(`${repostHighlightsTableRef}?${params.toString()}`);
      hadSuccessfulRequest = true;
      return extractList(data);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(toErrorMessage(error));
    }
  }

  if (!hadSuccessfulRequest && lastError) {
    throw lastError;
  }

  return [];
};

const listFollowersForUser = async (reposterId, reposterUsername) => {
  const safeReposterId = normalizeValue(reposterId);
  const safeReposterUsername = normalizeLower(reposterUsername);

  if (!safeReposterId && !safeReposterUsername) {
    return [];
  }

  const records = await listFollows();
  return records.filter((record) => {
    const followingId = normalizeValue(record.following_id);
    const followingName = normalizeLower(record.following_username);
    return (safeReposterId && followingId === safeReposterId)
      || (safeReposterUsername && followingName === safeReposterUsername);
  });
};

const createRepostHighlights = async (payload) => {
  if (!hasCoreConfig() || !repostHighlightsTableRef) {
    throw new Error('Missing repost highlights config. Check Netlify env.');
  }
  if (!followsTableRef) {
    throw new Error('Missing follows config. Check Netlify env.');
  }

  const postId = normalizeValue(payload.postId || payload.post_id);
  const reposterId = normalizeValue(payload.reposterId || payload.reposter_id);
  const reposterUsername = normalizeValue(payload.reposterUsername || payload.reposter_username);

  if (!postId || !reposterId) {
    throw new Error('Repost payload is incomplete.');
  }

  const now = new Date();
  const highlightDay = getDayKey(now);
  const nowIso = now.toISOString();
  const followers = await listFollowersForUser(reposterId, reposterUsername);

  /* 
   * FALLBACK STRATEGY: 
   * If filtering by 'highlight_day' fails (e.g. column missing or type mismatch), 
   * fallback to fetching ALL reposts for this post/reposter combo.
   * This ensures we don't crash with 500, but "one repost per day" becomes "one repost ever".
   */
  let existingSelf = [];
  try {
    if (!followers.length) {
      existingSelf = await listRepostHighlights({ postId, reposterId, highlightDay, limit: 1 });
    }
  } catch (error) {
    console.warn('[REPOST] Self-check with day failed, retrying without day:', toErrorMessage(error));
    existingSelf = await listRepostHighlights({ postId, reposterId, limit: 1 });
  }

  // If no followers, create a "self" repost record so the action is tracked for counting
  if (!followers.length) {
    if (existingSelf.length > 0) {
      return {
        ok: true,
        postId,
        reposterId,
        highlightDay,
        created: [],
        createdCount: 0,
        skippedCount: 1,
        targets: []
      };
    }

    // Create a self-entry (target is the reposter themselves)
    const selfRecord = await ncFetch(repostHighlightsTableRef, {
      method: 'POST',
      body: JSON.stringify({
        or: generatePublicId(),
        post_id: postId,
        reposter_id: reposterId,
        reposter_username: reposterUsername,
        target_user_id: reposterId,
        target_username: reposterUsername,
        highlight_day: highlightDay,
        created_or: nowIso,
        updated_or: nowIso
      })
    });

    return {
      ok: true,
      postId,
      reposterId,
      highlightDay,
      created: [selfRecord],
      createdCount: 1,
      skippedCount: 0,
      targets: [{ userId: reposterId, username: reposterUsername || undefined }]
    };
  }

  let existing = [];
  try {
    existing = await listRepostHighlights({ postId, reposterId, highlightDay, limit: 1000 });
  } catch (error) {
    console.warn('[REPOST] List with day failed, retrying without day:', toErrorMessage(error));
    existing = await listRepostHighlights({ postId, reposterId, limit: 1000 });
  }

  const seenTargets = new Set();

  existing.forEach((record) => {
    const targetId = normalizeValue(record.target_user_id);
    if (targetId) {
      seenTargets.add(`id:${targetId}`);
    }
    const targetName = normalizeLower(record.target_username);
    if (targetName) {
      seenTargets.add(`name:${targetName}`);
    }
  });

  const targets = [];
  let skippedCount = 0;

  followers.forEach((record) => {
    const targetUserId = normalizeValue(record.follower_id);
    const targetUsername = normalizeValue(record.follower_username);
    const targetNameKey = normalizeLower(targetUsername);
    const key = targetUserId ? `id:${targetUserId}` : (targetNameKey ? `name:${targetNameKey}` : '');

    if (!key) {
      return;
    }

    if (seenTargets.has(key)) {
      skippedCount += 1;
      return;
    }

    seenTargets.add(key);
    targets.push({ userId: targetUserId, username: targetUsername || undefined });
  });


  const tasks = targets.map((target) =>
    ncFetch(repostHighlightsTableRef, {
      method: 'POST',
      body: JSON.stringify({
        or: generatePublicId(),
        post_id: postId,
        reposter_id: reposterId,
        reposter_username: reposterUsername,
        target_user_id: target.userId,
        target_username: target.username || '',
        highlight_day: highlightDay,
        created_or: nowIso,
        updated_or: nowIso
      })
    })
  );

  const results = await Promise.allSettled(tasks);
  const created = [];
  let failedCount = 0;

  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      created.push(result.value);
    } else {
      failedCount += 1;
    }
  });

  return {
    ok: true,
    postId,
    reposterId,
    highlightDay,
    created,
    createdCount: created.length,
    skippedCount,
    failedCount,
    targets
  };
};

const deleteRepostHighlights = async (payload = {}) => {
  if (!hasCoreConfig() || !repostHighlightsTableRef) {
    throw new Error('Missing repost highlights config. Check Netlify env.');
  }

  const postId = normalizeValue(payload.postId || payload.post_id);
  const reposterId = normalizeValue(payload.reposterId || payload.reposter_id);
  const highlightDay = normalizeValue(payload.highlightDay || payload.highlight_day);

  if (!postId || !reposterId) {
    throw new Error('Repost payload is incomplete.');
  }

  const batchSize = 1000;
  const deleted = [];
  let offset = 0;

  while (true) {
    const list = await listRepostHighlights({
      postId,
      reposterId,
      highlightDay: highlightDay || undefined,
      limit: batchSize,
      offset
    });

    if (!list.length) {
      break;
    }

    deleted.push(...list);

    if (list.length < batchSize) {
      break;
    }

    offset += list.length;
  }

  if (deleted.length > 0) {
    await deleteRecordsByIds(repostHighlightsTableRef, deleted);
  }

  return {
    ok: true,
    postId,
    reposterId,
    highlightDay: highlightDay || undefined,
    deletedCount: deleted.length
  };
};

const parseCommaSeparated = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const listAllRepostHighlights = async (batchSize = 1000) => {
  if (!hasCoreConfig() || !repostHighlightsTableRef) {
    throw new Error('Missing repost highlights config. Check Netlify env.');
  }

  const all = [];
  let offset = 0;

  while (true) {
    const params = new URLSearchParams();
    params.set('limit', String(Math.max(1, Math.min(batchSize, 1000))));
    params.set('offset', String(Math.max(0, offset)));

    const data = await ncFetch(`${repostHighlightsTableRef}?${params.toString()}`);
    const list = extractList(data);
    all.push(...list);

    if (list.length < batchSize) {
      break;
    }
    offset += batchSize;
  }

  return all;
};

const buildIdWhere = (field, value) => {
  const safeStr = String(value).trim();
  const safeDouble = safeStr.replace(/"/g, '\\"');
  const safeSingle = safeStr.replace(/'/g, "\\'");
  const candidates = [
    `(${field},eq,"${safeDouble}")`,
    `(${field},eq,'${safeSingle}')`
  ];

  // If it looks like a simple integer, add unquoted version for numeric match
  if (/^-?\d+$/.test(safeStr)) {
    candidates.push(`(${field},eq,${safeStr})`);
  } else if (safeStr && !/[~(),]/.test(safeStr)) {
    candidates.push(`(${field},eq,${safeStr})`);
  }

  return candidates.join('~or');
};

const buildIdsWhere = (field, values = []) => {
  const clauses = values
    .map((value) => buildIdWhere(field, value))
    .filter(Boolean);
  return clauses.join('~or');
};

const fetchAllMediaRecords = async ({ tableRef, where, fields, limit = 1000 }) => {
  if (!tableRef) {
    return [];
  }

  const safeLimit = Math.max(1, Math.min(limit, 1000));
  const all = [];
  let offset = 0;

  while (true) {
    const params = new URLSearchParams();
    if (where) {
      params.set('where', where);
    }
    if (fields) {
      params.set('fields', fields);
    }
    params.set('limit', String(safeLimit));
    params.set('offset', String(Math.max(0, offset)));

    const data = await ncMediaFetch(`${tableRef}?${params.toString()}`);
    const list = extractList(data);
    all.push(...list);

    if (list.length < safeLimit) {
      break;
    }
    offset += list.length;
  }

  return all;
};

const fetchMediaRecordsByPostIds = async ({ tableRef, postIds, fieldCandidates }) => {
  const BATCH_SIZE = 25;
  const chunks = [];
  for (let i = 0; i < postIds.length; i += BATCH_SIZE) {
    chunks.push(postIds.slice(i, i + BATCH_SIZE));
  }

  console.log('[FETCH-MEDIA] Starting fetch for', postIds.length, 'postIds, fields:', fieldCandidates.join(', '));

  // Try ALL field candidates and combine results
  // This is necessary because records may have been created with different field names
  const allRecords = [];
  const seenIds = new Set();

  for (const field of fieldCandidates) {
    try {
      const results = await Promise.all(
        chunks.map((chunk) =>
          fetchAllMediaRecords({
            tableRef,
            where: buildIdsWhere(field, chunk)
          })
        )
      );
      const flatResults = results.flat();

      // Add unique records (avoid duplicates if same record has multiple matching fields)
      flatResults.forEach((record) => {
        const recordId = String(record?.Id || record?.or || record?.id || '');
        if (recordId && !seenIds.has(recordId)) {
          seenIds.add(recordId);
          allRecords.push(record);
        } else if (!recordId) {
          // No ID to dedupe, add anyway
          allRecords.push(record);
        }
      });

      if (flatResults.length > 0) {
        console.log(`[FETCH-MEDIA] Found ${flatResults.length} records using field '${field}'`);
      }
    } catch (error) {
      console.log(`[FETCH-MEDIA] Field '${field}' query failed:`, toErrorMessage(error));
      if (!isMissingFieldError(error)) {
        throw error;
      }
      // Field doesn't exist, continue to next candidate
    }
  }

  console.log(`[FETCH-MEDIA] Total unique records found: ${allRecords.length}`);
  return allRecords;
};


const pickFirstAttachment = (value) => {
  if (Array.isArray(value)) {
    return value[0];
  }
  if (value && typeof value === 'object') {
    return value;
  }
  return null;
};

const buildMediaItemFromRecord = (record) => {
  const recordAny = record && typeof record === 'object' ? record : {};
  const attachment = pickFirstAttachment(
    recordAny.photo_file
    ?? recordAny.photoFile
    ?? recordAny.attachment
    ?? recordAny.file
  );
  const urlCandidate = normalizeValue(
    recordAny.photo_url
    ?? recordAny.photoUrl
    ?? attachment?.url
    ?? attachment?.path
  );
  if (!urlCandidate) {
    return null;
  }

  const url = toAbsoluteUrl(mediaConfig.baseUrl, urlCandidate);
  const name = normalizeValue(
    recordAny.photo_name
    ?? recordAny.photoName
    ?? attachment?.title
    ?? attachment?.name
  );
  const type = normalizeValue(
    recordAny.photo_type
    ?? recordAny.photoType
    ?? attachment?.mimetype
    ?? attachment?.type
  );
  const sizeRaw = recordAny.photo_size ?? recordAny.photoSize ?? attachment?.size ?? attachment?.bytes;
  const size = Number(sizeRaw);

  const mediaItem = { url };
  if (name) {
    mediaItem.name = name;
  }
  if (type) {
    mediaItem.type = type;
  }
  if (Number.isFinite(size) && size > 0) {
    mediaItem.size = size;
  }

  return mediaItem;
};


const listPostMedia = async ({ postIds = [] } = {}) => {
  if (!hasMediaConfig() || !mediaTableRef) {
    console.log('[LIST-MEDIA] No media config available');
    return { mediaByPostId: {} };
  }

  // 1. Normalize Target Post IDs
  const targetPostIds = (postIds || [])
    .map(id => String(id || '').trim())
    .filter(Boolean);

  if (targetPostIds.length === 0) {
    return { mediaByPostId: {} };
  }

  console.log(`[LIST-MEDIA] Processing ${targetPostIds.length} posts. IDs: ${targetPostIds.slice(0, 3).join(', ')}...`);

  // 2. Fetch Post Details (User ID & Timestamp) for Fail-Safe
  let postsMap = new Map(); // postId -> { userId, createdOr }
  let authors = new Set();

  try {
    if (hasCoreConfig() && postsTableRef) {
      const chunks = [];
      const BATCH_SIZE = 25;
      for (let i = 0; i < targetPostIds.length; i += BATCH_SIZE) {
        chunks.push(targetPostIds.slice(i, i + BATCH_SIZE));
      }

      const postFetches = chunks.map(chunk =>
        ncFetch(postsTableRef, {
          query: {
            where: buildIdsWhere('or', chunk),
            limit: 100
          }
        }).then(r => extractList(r)).catch(() => [])
      );

      const posts = (await Promise.all(postFetches)).flat();

      posts.forEach(p => {
        const pId = normalizeValue(p.or || p.Id || p.id);
        const uId = normalizeValue(p.user_id || p.userId);
        if (pId && uId) {
          postsMap.set(pId, {
            userId: uId,
            created: toTimestamp(p.created_or || p.created_at) || Date.now()
          });
          authors.add(uId);
        }
      });
      console.log(`[LIST-MEDIA] Resolved authors: ${authors.size} unique users from ${posts.length} posts.`);
    }
  } catch (err) {
    console.warn('[LIST-MEDIA] Failed to fetch post metadata for fail-safe:', toErrorMessage(err));
  }

  // 3. Robust Fetching Strategy: Fetch by Authors (User ID) + Post IDs
  let allRecords = [];
  try {
    const authorIds = Array.from(authors);
    const fetchTasks = [];

    // Strategy A: Explicit fetch
    fetchTasks.push(fetchMediaRecordsByPostIds({
      tableRef: mediaTableRef,
      postIds: targetPostIds,
      fieldCandidates: ['or', 'post_id', 'postId', 'post_or']
    }).catch(() => []));

    // Strategy B: Fail-Safe User fetch
    if (authorIds.length > 0) {
      const BATCH_SIZE = 10;
      for (let i = 0; i < authorIds.length; i += BATCH_SIZE) {
        const chunk = authorIds.slice(i, i + BATCH_SIZE);
        const where = chunk.map(uid => `(user_id,eq,${uid})`).join('~or');
        fetchTasks.push(fetchAllMediaRecords({
          tableRef: mediaTableRef,
          where,
          limit: 1000
        }).catch(() => []));
      }
    }

    const results = await Promise.all(fetchTasks);
    allRecords = results.flat();

    // Deduplicate
    const seenMap = new Map();
    const uniqueRecords = [];
    allRecords.forEach(r => {
      const rId = String(r.Id || r.or || r.id || Math.random());
      if (!seenMap.has(rId)) {
        seenMap.set(rId, true);
        uniqueRecords.push(r);
      }
    });
    allRecords = uniqueRecords;

    console.log(`[LIST-MEDIA] Total unique media records fetched: ${allRecords.length}`);

  } catch (error) {
    console.error('[LIST-MEDIA] Fetch crash:', toErrorMessage(error));
    return { mediaByPostId: {} };
  }

  // 4. Matches
  const mediaByPostId = {};

  allRecords.forEach((record, index) => {
    // LOG 1st 2 records
    if (index < 2) {
      console.log(`[LIST-MEDIA] DEBUG RECORD #${index + 1}:`, JSON.stringify(record, null, 2));
    }

    const mediaItem = buildMediaItemFromRecord(record);
    if (!mediaItem || !mediaItem.url) return;

    let matchedPostId = null;
    let matchMethod = 'none';

    // 4.1. Explicit Link Check
    const candidates = [];
    if (record.or) {
      if (typeof record.or === 'object') candidates.push(String(record.or.Id || record.or.id || '').trim());
      else candidates.push(String(record.or).trim());
    }
    if (record.post_id) {
      if (typeof record.post_id === 'object') candidates.push(String(record.post_id.Id || record.post_id.id || '').trim());
      else candidates.push(String(record.post_id).trim());
    }
    if (record.postId) candidates.push(String(record.postId).trim());
    if (record.post_or) candidates.push(String(record.post_or).trim());

    for (const cand of candidates) {
      if (cand && targetPostIds.includes(cand)) {
        matchedPostId = cand;
        matchMethod = 'explicit';
        break;
      }
    }

    // 4.2. Fail-Safe (User + Time)
    if (!matchedPostId) {
      const recUserId = normalizeValue(record.user_id || record.userId);
      const recTime = toTimestamp(record.created_or || record.created_at);

      if (recUserId && recTime) {
        const THRESHOLD = 5 * 60 * 1000; // 5 mins
        let bestCandidateId = null;
        let minTimeDiff = Infinity;

        for (const [pId, pInfo] of postsMap.entries()) {
          if (pInfo.userId === recUserId) {
            const diff = Math.abs(pInfo.created - recTime);
            if (diff < THRESHOLD && diff < minTimeDiff) {
              minTimeDiff = diff;
              bestCandidateId = pId;
            }
          }
        }
        if (bestCandidateId) {
          matchedPostId = bestCandidateId;
          matchMethod = 'failsafe';
        }
      }
    }

    if (matchedPostId) {
      if (!mediaByPostId[matchedPostId]) {
        mediaByPostId[matchedPostId] = [];
      }
      if (!mediaByPostId[matchedPostId].some(m => m.url === mediaItem.url)) {
        mediaByPostId[matchedPostId].push(mediaItem);
      }
    }
  });

  const matchedCount = Object.keys(mediaByPostId).length;
  console.log(`[LIST-MEDIA] Matched content for ${matchedCount} / ${targetPostIds.length} posts.`);

  return { mediaByPostId };
};

const buildRepostCounts = (records, postIds = []) => {
  const filter = postIds.length > 0 ? new Set(postIds) : null;
  const repostersByPost = new Map();

  records.forEach((record) => {
    const postId = normalizeValue(record.post_id ?? record.postId);
    const reposterId = normalizeValue(record.reposter_id ?? record.reposterId);
    if (!postId || !reposterId) {
      return;
    }
    if (filter && !filter.has(postId)) {
      return;
    }

    const existing = repostersByPost.get(postId) || new Set();
    existing.add(reposterId);
    repostersByPost.set(postId, existing);
  });

  const counts = {};
  repostersByPost.forEach((reposters, postId) => {
    counts[postId] = reposters.size;
  });

  return counts;
};

const listRepostCounts = async (postIds = []) => {
  const records = await listAllRepostHighlights();
  return buildRepostCounts(records, postIds);
};

const listComments = async ({ postId, postIds, limit, offset }) => {
  if (!hasCoreConfig() || !commentsTableRef) {
    throw new Error('Missing comments config. Check Netlify env.');
  }

  const safeLimit = Math.max(0, toPositiveInt(limit, 1000));
  const safeOffset = Math.max(0, toPositiveInt(offset, 0));
  const safePostIds = Array.isArray(postIds) ? postIds.filter(Boolean) : [];

  const params = new URLSearchParams();
  if (postId) {
    params.set('where', buildIdWhere('post_id', postId));
  } else if (safePostIds.length > 0) {
    params.set('where', buildIdsWhere('post_id', safePostIds));
  }
  params.set('limit', String(safeLimit));
  params.set('offset', String(safeOffset));
  // Default sort? If not provided, let NocoDB decide (usually ID or CreatedAt).
  // But App.tsx sorts anyway.

  const data = await ncFetch(`${commentsTableRef}?${params.toString()}`);
  return extractList(data);
};

const createComment = async (payload) => {
  if (!hasCoreConfig() || !commentsTableRef) {
    throw new Error('Missing comments config. Check Netlify env.');
  }

  const now = new Date().toISOString();
  const commentId = generatePublicId();
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const text = String(payload.text || payload.comment || '').trim();

  if (!postId || !userId || !username || !text) {
    throw new Error('Comment payload is incomplete.');
  }

  return ncFetch(commentsTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: commentId,
      post_id: postId,
      user_id: userId,
      username,
      comment_text: text,
      created_or: now,
      updated_or: now
    })
  });
};

// ============================================================
// COMMENT LIKES FUNCTIONS
// ============================================================

const listCommentLikes = async ({ commentId, commentIds, limit, offset }) => {
  if (!hasCoreConfig() || !commentLikesTableRef) {
    throw new Error('Missing comment_likes config. Check Netlify env.');
  }

  const safeLimit = Math.max(0, toPositiveInt(limit, 1000));
  const safeOffset = Math.max(0, toPositiveInt(offset, 0));
  const safeCommentIds = Array.isArray(commentIds) ? commentIds.filter(Boolean) : [];

  const params = new URLSearchParams();
  if (commentId) {
    params.set('where', buildIdWhere('comment_id', commentId));
  } else if (safeCommentIds.length > 0) {
    params.set('where', buildIdsWhere('comment_id', safeCommentIds));
  }
  params.set('limit', String(safeLimit));
  params.set('offset', String(safeOffset));

  const data = await ncFetch(`${commentLikesTableRef}?${params.toString()}`);
  return extractList(data);
};

const findCommentLikeByPair = async (commentId, userId) => {
  if (!hasCoreConfig() || !commentLikesTableRef) {
    return null;
  }

  const safeCommentId = String(commentId || '').trim();
  const safeUserId = String(userId || '').trim();
  if (!safeCommentId || !safeUserId) {
    return null;
  }

  const commentCandidates = buildWhereCandidates('comment_id', safeCommentId);
  const userCandidates = buildWhereCandidates('user_id', safeUserId);

  for (let i = 0; i < commentCandidates.length; i++) {
    const commentClause = commentCandidates[i];
    const userClause = userCandidates[i] || userCandidates[0];
    const where = `${commentClause}~and${userClause}`;
    try {
      const data = await ncFetch(`${commentLikesTableRef}?where=${encodeURIComponent(where)}&limit=1`);
      const list = extractList(data);
      if (list.length > 0) {
        return list[0];
      }
    } catch (error) {
      // Continue trying other candidates
    }
  }
  return null;
};

const createCommentLike = async (payload) => {
  if (!hasCoreConfig() || !commentLikesTableRef) {
    throw new Error('Missing comment_likes config. Check Netlify env.');
  }

  const commentId = String(payload.commentId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();

  if (!commentId || !userId || !username) {
    throw new Error('Comment like payload is incomplete.');
  }

  // Check for existing like
  const existing = await findCommentLikeByPair(commentId, userId);
  if (existing) {
    return existing; // Already liked
  }

  const now = new Date().toISOString();
  const likeId = generatePublicId();
  return ncFetch(commentLikesTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: likeId,
      comment_id: commentId,
      user_id: userId,
      username,
      created_or: now
    })
  });
};

const deleteCommentLike = async (likeId) => {
  if (!hasCoreConfig() || !commentLikesTableRef) {
    throw new Error('Missing comment_likes config. Check Netlify env.');
  }

  return ncFetch(`${commentLikesTableRef}/${likeId}`, { method: 'DELETE' });
};

// ============================================================
// COMMENT REPLIES FUNCTIONS
// ============================================================

const listCommentReplies = async ({ parentCommentId, postId, limit, offset }) => {
  if (!hasCoreConfig() || !commentRepliesTableRef) {
    throw new Error('Missing comment_replies config. Check Netlify env.');
  }

  const safeLimit = Math.max(0, toPositiveInt(limit, 1000));
  const safeOffset = Math.max(0, toPositiveInt(offset, 0));

  const params = new URLSearchParams();
  const whereClauses = [];

  if (parentCommentId) {
    whereClauses.push(buildIdWhere('parent_comment_id', parentCommentId));
  }
  if (postId) {
    whereClauses.push(buildIdWhere('post_id', postId));
  }

  if (whereClauses.length > 0) {
    params.set('where', whereClauses.join('~and'));
  }

  params.set('limit', String(safeLimit));
  params.set('offset', String(safeOffset));
  params.set('sort', '-created_or');

  const data = await ncFetch(`${commentRepliesTableRef}?${params.toString()}`);
  return extractList(data);
};

const createCommentReply = async (payload) => {
  if (!hasCoreConfig() || !commentRepliesTableRef) {
    throw new Error('Missing comment_replies config. Check Netlify env.');
  }

  const parentCommentId = String(payload.parentCommentId || '').trim();
  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();
  const username = String(payload.username || '').trim();
  const text = String(payload.text || payload.replyText || '').trim();

  if (!parentCommentId || !postId || !userId || !username || !text) {
    throw new Error('Comment reply payload is incomplete.');
  }

  const now = new Date().toISOString();
  const replyId = generatePublicId();
  return ncFetch(commentRepliesTableRef, {
    method: 'POST',
    body: JSON.stringify({
      or: replyId,
      parent_comment_id: parentCommentId,
      post_id: postId,
      user_id: userId,
      username,
      reply_text: text,
      created_or: now,
      updated_or: now
    })
  });
};

const listVerifiedUsers = async () => {
  if (!hasCoreConfig() || !verifiedUsersTableRef) {
    throw new Error('Missing verified users config.');
  }

  // Only get approved users
  const where = '(isApproved,eq,true)';
  const params = new URLSearchParams();
  params.set('where', where);
  params.set('limit', '1000'); // Reasonable limit for now

  try {
    const data = await ncFetch(`${verifiedUsersTableRef}?${params.toString()}`);
    const records = extractList(data);
    const now = Date.now();
    return records.filter((record) => {
      const status = normalizeLowerValue(
        record.subscription_status
        ?? record.subscriptionStatus
        ?? record.status
      );
      if (status && status !== 'active') {
        return false;
      }
      const expiresAt = toTimestamp(
        record.subscription_end_at
        ?? record.subscriptionEndAt
        ?? record.subscription_expires
        ?? record.subscriptionExpires
      );
      if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
        if (expiresAt <= now) {
          return false;
        }
      }
      return true;
    });
  } catch (error) {
    console.warn('Failed to list verified users:', toErrorMessage(error));
    return [];
  }
};

const listRecordsByPostId = async (tableRef, postId, batchSize = 200) => {
  const safePostId = String(postId || '').trim();
  if (!safePostId) {
    return [];
  }

  const escapedPostId = safePostId.replace(/"/g, '\\"');
  const all = [];
  let offset = 0;

  while (true) {
    const params = new URLSearchParams();
    params.set('where', `(post_id,eq,"${escapedPostId}")`);
    params.set('limit', String(batchSize));
    params.set('offset', String(offset));

    const data = await ncFetch(`${tableRef}?${params.toString()}`);
    const list = extractList(data);
    all.push(...list);

    if (list.length < batchSize) {
      break;
    }
    offset += batchSize;
  }

  return all;
};

const deleteRecordsByIds = async (tableRef, records) => {
  const tasks = records
    .map((record) => {
      const recordId = record.Id ?? record.id ?? record.or;
      if (!recordId) {
        return null;
      }
      return ncFetch(`${tableRef}/${recordId}`, { method: 'DELETE' });
    })
    .filter(Boolean);

  if (tasks.length === 0) {
    return;
  }

  await Promise.all(tasks);
};

const deletePostCascade = async (payload) => {
  if (!hasCoreConfig() || !postsTableRef) {
    throw new Error('Missing posts config. Check Netlify env.');
  }
  if (!likesTableRef) {
    throw new Error('Missing likes config. Check Netlify env.');
  }
  if (!commentsTableRef) {
    throw new Error('Missing comments config. Check Netlify env.');
  }

  const postId = String(payload.postId || '').trim();
  const userId = String(payload.userId || '').trim();

  if (!postId || !userId) {
    throw createHttpError(400, 'Delete payload is incomplete.');
  }

  const user = await findUserById(userId);
  if (!user) {
    throw createHttpError(403, 'Unauthorized to delete this post.');
  }

  const post = await findPostById(postId);
  if (!post) {
    throw createHttpError(404, 'Post not found.');
  }

  const postUserId = String(post.user_id || '').trim();
  if (!postUserId || postUserId !== userId) {
    throw createHttpError(403, 'Unauthorized to delete this post.');
  }

  const postRecordId = post.Id ?? post.id ?? post.or;
  if (!postRecordId) {
    throw new Error('Missing post record id.');
  }

  const [likes, comments, repostHighlights] = await Promise.all([
    listRecordsByPostId(likesTableRef, postId),
    listRecordsByPostId(commentsTableRef, postId),
    repostHighlightsTableRef ? listRecordsByPostId(repostHighlightsTableRef, postId) : []
  ]);

  await Promise.all([
    deleteRecordsByIds(likesTableRef, likes),
    deleteRecordsByIds(commentsTableRef, comments),
    repostHighlightsTableRef ? deleteRecordsByIds(repostHighlightsTableRef, repostHighlights) : null
  ].filter(Boolean));

  await ncFetch(`${postsTableRef}/${postRecordId}`, { method: 'DELETE' });

  return {
    ok: true,
    postId,
    deletedLikes: likes.length,
    deletedComments: comments.length,
    deletedReposts: repostHighlights.length
  };
};

const getSocialLinks = async (userId) => {
  if (!hasCoreConfig() || !socialTableRef) {
    throw new Error('Missing social links config. Check Netlify env.');
  }

  const safeUserId = String(userId || '').trim();
  if (!safeUserId) {
    throw new Error('Missing user id for social links.');
  }

  return findSocialByUserId(safeUserId);
};

const upsertSocialLinks = async (payload) => {
  if (!hasCoreConfig() || !socialTableRef) {
    throw new Error('Missing social links config. Check Netlify env.');
  }

  const userId = String(payload.userId || payload.user_id || '').trim();
  const username = String(payload.username || '').trim();
  const instagramUrl = String(payload.instagramUrl || payload.instagram_url || '').trim();
  const telegramUrl = String(payload.telegramUrl || payload.telegram_url || '').trim();
  const whatsappUrl = String(payload.whatsappUrl || payload.whatsapp_url || '').trim();
  const tiktokUrl = String(payload.tiktokUrl || payload.tiktok_url || '').trim();

  if (!userId || !username) {
    throw new Error('Social links payload is incomplete.');
  }

  const now = new Date().toISOString();
  const socialRecord = await findSocialByUserId(userId);
  const basePayload = {
    user_id: userId,
    username,
    instagram_url: instagramUrl,
    telegram_url: telegramUrl,
    whatsapp_url: whatsappUrl,
    tiktok_url: tiktokUrl,
    updated_or: now
  };

  if (socialRecord) {
    const recordId = socialRecord.Id ?? socialRecord.id ?? socialRecord.or;
    if (recordId) {
      return ncFetch(`${socialTableRef}/${recordId}`, {
        method: 'PATCH',
        body: JSON.stringify(basePayload)
      });
    }
  }

  return ncFetch(socialTableRef, {
    method: 'POST',
    body: JSON.stringify({
      ...basePayload,
      or: generatePublicId(),
      created_or: now
    })
  });
};

const getRouteParts = (rawPath) => {
  const withoutFunction = rawPath
    .replace(/^\/\.netlify\/functions\/nocodb/, '')
    .replace(/^\/api/, '');
  return withoutFunction.replace(/^\/+/, '').split('/').filter(Boolean);
};

const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return jsonResponse(200, { ok: true });
  }

  const method = event.httpMethod || 'GET';
  const pathParts = getRouteParts(event.path || '');
  const isAuthRoute = method === 'POST'
    && pathParts[0] === 'auth'
    && (pathParts[1] === 'login' || pathParts[1] === 'register');
  const authAttempt = isAuthRoute
    ? (() => {
      const ip = getClientIp(event) || 'unknown';
      const userAgent = String(getHeader(event.headers || {}, 'user-agent') || '');
      return {
        ip,
        key: `auth:${ip}`,
        action: pathParts[1],
        userAgent,
        path: event.path || ''
      };
    })()
    : null;

  if (authAttempt) {
    const now = Date.now();

    // Step 1: Check persistent ban from NocoDB (works across all serverless instances)
    try {
      const persistentBan = await checkPersistentBan(authAttempt.ip);
      if (persistentBan.banned) {
        logAuthRateEvent('blocked-persistent', {
          ip: authAttempt.ip,
          action: authAttempt.action,
          path: authAttempt.path,
          userAgent: authAttempt.userAgent,
          banUntil: new Date(persistentBan.bannedUntil).toISOString(),
          source: 'nocodb'
        });
        return jsonResponse(
          429,
          { ok: false, error: 'Too many attempts. Please try again later.' },
          { 'Retry-After': String(persistentBan.retryAfter) }
        );
      }
    } catch (persistentError) {
      console.warn('[RATE-LIMIT] Persistent check failed, using in-memory fallback:', toErrorMessage(persistentError));
    }

    // Step 2: Check in-memory ban (fast fallback for same-instance requests)
    const banCheck = authRateLimiter.check(authAttempt.key, now);
    if (!banCheck.allowed) {
      logAuthRateEvent('blocked-memory', {
        ip: authAttempt.ip,
        action: authAttempt.action,
        path: authAttempt.path,
        userAgent: authAttempt.userAgent,
        banUntil: new Date(banCheck.banUntil).toISOString(),
        source: 'memory'
      });
      return jsonResponse(
        429,
        { ok: false, error: 'Too many attempts. Please try again later.' },
        { 'Retry-After': String(banCheck.retryAfter) }
      );
    }
  }

  try {
    if (pathParts.length === 0) {
      return jsonResponse(200, { ok: true });
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'register' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await registerUser(payload);
      if (authAttempt) {
        const now = Date.now();
        if (result.ok) {
          // Clear both in-memory and persistent rate limits on success
          authRateLimiter.recordSuccess(authAttempt.key);
          try {
            await clearPersistentRateLimit(authAttempt.ip);
          } catch (clearError) {
            console.warn('[RATE-LIMIT] Failed to clear persistent rate limit:', toErrorMessage(clearError));
          }
        } else {
          // Record failure in both in-memory and persistent storage
          const failure = authRateLimiter.recordFailure(authAttempt.key, now);
          try {
            const persistentFailure = await recordPersistentFailure(authAttempt.ip, authAttempt.action);
            if (persistentFailure.banTriggered) {
              logAuthRateEvent('ban-persistent', {
                ip: authAttempt.ip,
                action: authAttempt.action,
                path: authAttempt.path,
                userAgent: authAttempt.userAgent,
                banUntil: new Date(persistentFailure.bannedUntil).toISOString(),
                source: 'nocodb'
              });
            }
          } catch (persistError) {
            console.warn('[RATE-LIMIT] Persistent failure recording failed:', toErrorMessage(persistError));
          }
          if (failure.banTriggered) {
            logAuthRateEvent('ban-memory', {
              ip: authAttempt.ip,
              action: authAttempt.action,
              path: authAttempt.path,
              userAgent: authAttempt.userAgent,
              banUntil: new Date(failure.banUntil).toISOString(),
              source: 'memory'
            });
          }
        }
      }
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'login' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await loginUser(payload);
      if (authAttempt) {
        const now = Date.now();
        if (result.ok) {
          // Clear both in-memory and persistent rate limits on success
          authRateLimiter.recordSuccess(authAttempt.key);
          try {
            await clearPersistentRateLimit(authAttempt.ip);
          } catch (clearError) {
            console.warn('[RATE-LIMIT] Failed to clear persistent rate limit:', toErrorMessage(clearError));
          }
        } else {
          // Record failure in both in-memory and persistent storage
          const failure = authRateLimiter.recordFailure(authAttempt.key, now);
          try {
            const persistentFailure = await recordPersistentFailure(authAttempt.ip, authAttempt.action);
            if (persistentFailure.banTriggered) {
              logAuthRateEvent('ban-persistent', {
                ip: authAttempt.ip,
                action: authAttempt.action,
                path: authAttempt.path,
                userAgent: authAttempt.userAgent,
                banUntil: new Date(persistentFailure.bannedUntil).toISOString(),
                source: 'nocodb'
              });
            }
          } catch (persistError) {
            console.warn('[RATE-LIMIT] Persistent failure recording failed:', toErrorMessage(persistError));
          }
          if (failure.banTriggered) {
            logAuthRateEvent('ban-memory', {
              ip: authAttempt.ip,
              action: authAttempt.action,
              path: authAttempt.path,
              userAgent: authAttempt.userAgent,
              banUntil: new Date(failure.banUntil).toISOString(),
              source: 'memory'
            });
          }
        }
      }
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'check' && method === 'GET') {
      const email = event.queryStringParameters?.email || '';
      const result = await checkUserExists(email);
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'lookup' && method === 'GET') {
      const identifier = String(event.queryStringParameters?.identifier || '').trim();
      if (!identifier) {
        return jsonResponse(400, { ok: false, error: 'Missing identifier.' });
      }
      if (!hasCoreConfig() || !usersTableRef) {
        return jsonResponse(200, { ok: false, error: 'Missing server config.' });
      }
      const looksLikeEmail = identifier.includes('@');
      let user = looksLikeEmail
        ? await findUserByField('email', identifier.toLowerCase())
        : await findUserByField('username', identifier);
      if (!user && looksLikeEmail) {
        user = await findUserByFieldCaseInsensitive('email', identifier.toLowerCase());
      }
      if (!user && !looksLikeEmail) {
        user = await findUserByFieldCaseInsensitive('username', identifier);
      }
      if (!user) {
        return jsonResponse(200, { ok: false, error: 'Account not found.' });
      }
      return jsonResponse(200, { ok: true, user: stripSensitiveUser(user) });
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'verify' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await verifyAccount(payload);
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'auth' && pathParts[1] === 'password' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await updateAccount(payload);
      return jsonResponse(200, result);
    }

    // Change display name endpoint
    if (pathParts[0] === 'auth' && pathParts[1] === 'change-name' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await updateUserDisplayName(payload);
      return jsonResponse(200, result);
    }

    // Check username availability endpoint
    if (pathParts[0] === 'auth' && pathParts[1] === 'check-username' && method === 'GET') {
      const username = event.queryStringParameters?.username || '';
      const excludeUserId = event.queryStringParameters?.excludeUserId || '';
      const result = await checkUsernameAvailable(username, excludeUserId);
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'posts' && pathParts.length >= 2 && method === 'GET') {
      const postId = decodeURIComponent(pathParts[1] || '');
      if (!postId) {
        return jsonResponse(400, { error: 'Missing post ID' });
      }

      if (!hasCoreConfig() || !postsTableRef) {
        throw new Error('Missing posts config. Check Netlify env.');
      }

      try {
        const post = await findPostById(postId);
        if (!post) {
          return jsonResponse(404, { error: 'Post not found' });
        }

        // Normalize to list for premium flag attachment
        const list = [post];
        const boostedList = await attachPremiumFlagsToPosts(list);
        return jsonResponse(200, boostedList[0]);
      } catch (error) {
        console.error('[GET POST] Error:', error);
        return jsonResponse(500, { error: toErrorMessage(error) });
      }
    }

    if (pathParts[0] === 'posts' && method === 'GET') {
      const viewerId = event.queryStringParameters?.viewerId || event.queryStringParameters?.userId || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const authorId = event.queryStringParameters?.authorId || '';
      const fields = event.queryStringParameters?.fields || '';
      const list = await listPosts(viewerId, { limit, offset, authorId, fields });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'search' && pathParts[1] === 'profiles' && method === 'GET') {
      if (!hasCoreConfig() || !usersTableRef) {
        throw new Error('Missing users config. Check Netlify env.');
      }
      const query = event.queryStringParameters?.query || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await searchTableRecords({
        tableRef: usersTableRef,
        fields: ['full_name', 'username', 'email'],
        query,
        limit,
        offset,
        sort: '-created_or'
      });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'search' && pathParts[1] === 'posts' && method === 'GET') {
      if (!hasCoreConfig() || !postsTableRef) {
        throw new Error('Missing posts config. Check Netlify env.');
      }
      const query = event.queryStringParameters?.query || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const viewerId = event.queryStringParameters?.viewerId || '';

      const list = await searchTableRecords({
        tableRef: postsTableRef,
        fields: ['content', 'username'],
        query,
        limit, // Note: We might under-fetch if many private posts, but acceptable for now
        offset, // Offset might skip public posts if private ones are skipped, this is a known limitation of in-memory filtering of paginated API
        sort: '-created_or'
      });

      const safeViewerId = String(viewerId || '').trim();
      let filteredList = list;

      // Filter logic duplication from listPosts - should be shared function ideally
      // But adhering to file structure, inline here
      if (!safeViewerId) {
        filteredList = list.filter(p => !normalizeBooleanFlag(p.is_private));
      } else {
        const allFollows = await listFollows();
        const followingIds = new Set(
          allFollows
            .filter(f => String(f.follower_id) === safeViewerId)
            .map(f => String(f.following_id))
        );
        filteredList = list.filter(post => {
          if (!normalizeBooleanFlag(post.is_private)) return true;
          const postOwnerId = String(post.user_id || '');
          if (postOwnerId === safeViewerId) return true;
          if (followingIds.has(postOwnerId)) return true;
          return false;
        });
      }

      const boostedList = await attachPremiumFlagsToPosts(filteredList);
      return jsonResponse(200, boostedList);
    }

    if (pathParts[0] === 'chats' && method === 'GET') {
      const userId = event.queryStringParameters?.userId || '';
      const otherUserId = event.queryStringParameters?.otherUserId || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listChatMessages({
        userId,
        otherUserId,
        limit,
        offset
      });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'chats' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createChatMessage(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'media' && method === 'GET') {
      const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
      const postId = String(event.queryStringParameters?.postId || '').trim();
      const ids = postIds.length > 0 ? postIds : (postId ? [postId] : []);
      const result = await listPostMedia({ postIds: ids });
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'media' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const results = await createMediaRecords(payload);
      const media = results.map((item) => ({
        ...item.media,
        recordId: item.record?.or || item.record?.Id || ''
      }));
      return jsonResponse(200, { media });
    }

    if (pathParts[0] === 'posts' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createPost(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'posts' && pathParts.length >= 2 && method === 'DELETE') {
      const postId = decodeURIComponent(pathParts[1] || '');
      const payload = JSON.parse(event.body || '{}');
      const userId = payload.userId || event.queryStringParameters?.userId || '';
      const result = await deletePostCascade({ postId, userId });
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'likes' && method === 'GET') {
      const summaryFlag = event.queryStringParameters?.summary || event.queryStringParameters?.counts;
      const wantsSummary = summaryFlag === '1' || summaryFlag === 'true';
      if (wantsSummary) {
        const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
        const viewerId = event.queryStringParameters?.viewerId || '';
        const summary = await listLikeSummaries({ postIds, viewerId });
        return jsonResponse(200, summary);
      }

      const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
      const userId = event.queryStringParameters?.userId || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listLikes({ postIds, userId, limit, offset });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'likes' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createLike(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'likes' && pathParts.length >= 2 && method === 'DELETE') {
      const result = await deleteLike(pathParts[1]);
      return jsonResponse(200, { ok: true, result });
    }

    if (pathParts[0] === 'verified-users' && method === 'GET') {
      const result = await listVerifiedUsers();
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'follows' && method === 'GET') {
      const list = await listFollows();
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'follows' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createFollow(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'follows' && pathParts.length >= 2 && method === 'DELETE') {
      await deleteFollow(pathParts[1]);
      return jsonResponse(200, { ok: true });
    }

    if (pathParts[0] === 'reposts' && pathParts[1] === 'counts' && method === 'GET') {
      const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
      const counts = await listRepostCounts(postIds);
      return jsonResponse(200, { counts });
    }

    if (pathParts[0] === 'reposts' && method === 'GET') {
      const postId = event.queryStringParameters?.postId || '';
      const reposterId = event.queryStringParameters?.reposterId || '';
      const targetUserId = event.queryStringParameters?.targetUserId || '';
      const highlightDay = event.queryStringParameters?.highlightDay || '';
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listRepostHighlights({
        postId,
        reposterId,
        targetUserId,
        highlightDay,
        limit,
        offset
      });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'reposts' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const result = await createRepostHighlights(payload);
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'reposts' && method === 'DELETE') {
      const payload = JSON.parse(event.body || '{}');
      const result = await deleteRepostHighlights(payload);
      return jsonResponse(200, result);
    }

    if (pathParts[0] === 'comments' && method === 'GET') {
      const summaryFlag = event.queryStringParameters?.summary || event.queryStringParameters?.counts;
      const wantsSummary = summaryFlag === '1' || summaryFlag === 'true';
      if (wantsSummary) {
        const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
        const summary = await listCommentCounts({ postIds });
        return jsonResponse(200, summary);
      }

      const postId = event.queryStringParameters?.postId;
      const postIds = parseCommaSeparated(event.queryStringParameters?.postIds || '');
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listComments({ postId, postIds, limit, offset });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'comments' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createComment(payload);
      return jsonResponse(200, record);
    }

    // ============================================================
    // COMMENT LIKES ENDPOINTS
    // ============================================================

    if (pathParts[0] === 'comment-likes' && method === 'GET') {
      const commentId = event.queryStringParameters?.commentId;
      const commentIds = parseCommaSeparated(event.queryStringParameters?.commentIds || '');
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listCommentLikes({ commentId, commentIds, limit, offset });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'comment-likes' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createCommentLike(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'comment-likes' && pathParts.length >= 2 && method === 'DELETE') {
      await deleteCommentLike(pathParts[1]);
      return jsonResponse(200, { ok: true });
    }

    // ============================================================
    // COMMENT REPLIES ENDPOINTS
    // ============================================================

    if (pathParts[0] === 'comment-replies' && method === 'GET') {
      const parentCommentId = event.queryStringParameters?.parentCommentId;
      const postId = event.queryStringParameters?.postId;
      const limit = event.queryStringParameters?.limit;
      const offset = event.queryStringParameters?.offset;
      const list = await listCommentReplies({ parentCommentId, postId, limit, offset });
      return jsonResponse(200, list);
    }

    if (pathParts[0] === 'comment-replies' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await createCommentReply(payload);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'social' && method === 'GET') {
      const userId = event.queryStringParameters?.userId || '';
      const record = await getSocialLinks(userId);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'social' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await upsertSocialLinks(payload);
      return jsonResponse(200, record);
    }

    // ============================================================
    // PRIVACY ENDPOINTS
    // ============================================================

    if (pathParts[0] === 'privacy' && pathParts[1] === 'check-follow' && method === 'GET') {
      const viewerId = event.queryStringParameters?.viewerId || '';
      const targetUserId = event.queryStringParameters?.targetUserId || '';
      const isFollowing = await checkFollowRelation(viewerId, targetUserId);
      return jsonResponse(200, { isFollowing });
    }

    // Bulk privacy lookup - returns map of userId -> isPrivate
    if (pathParts[0] === 'privacy' && pathParts[1] === 'all' && method === 'GET') {
      const privacyMap = await listAllPrivacy();
      return jsonResponse(200, privacyMap);
    }

    if (pathParts[0] === 'privacy' && method === 'GET') {
      const userId = event.queryStringParameters?.userId || '';
      const record = await getPrivacyByUserId(userId);
      return jsonResponse(200, record);
    }

    if (pathParts[0] === 'privacy' && method === 'POST') {
      const payload = JSON.parse(event.body || '{}');
      const record = await upsertPrivacy(payload);
      return jsonResponse(200, record);
    }

    return jsonResponse(404, { error: 'Not found' });
  } catch (error) {
    console.error('[HANDLER ERROR]', error);
    const statusCode = typeof error?.statusCode === 'number' ? error.statusCode : 500;
    return jsonResponse(statusCode, { error: toErrorMessage(error) });
  }
};

export default vercelAdapter(handler);
