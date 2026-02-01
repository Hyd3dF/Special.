import type { CreatePostPayload } from '../types';

const FIELD_LIMITS = {
  postTitle: 120,
  postBody: 4000,
  postTag: 24,
  postCategory: 48,
  comment: 500,
  username: 32,
  fullName: 80,
  email: 254,
  identifier: 254,
  password: 128,
  socialUrl: 2048
};

const stripControlChars = (value: string, keepNewlines = false) => {
  if (!value) {
    return '';
  }

  const pattern = keepNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, '');
};

const clampLength = (value: string, max: number) => {
  if (!value) {
    return '';
  }
  return value.length > max ? value.slice(0, max) : value;
};

const normalizeSingleLine = (value: string) => {
  const cleaned = stripControlChars(value);
  return cleaned.replace(/\s+/g, ' ').trim();
};

const sanitizeTitle = (value: string) =>
  clampLength(normalizeSingleLine(value), FIELD_LIMITS.postTitle);

const sanitizeTag = (value: string) => {
  const cleaned = normalizeSingleLine(value).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  return clampLength(cleaned, FIELD_LIMITS.postTag) || 'POST';
};

const sanitizeCategorySlug = (value: string) => {
  const cleaned = normalizeSingleLine(value).toLowerCase();
  const dashed = cleaned.replace(/[\s_]+/g, '-');
  const stripped = dashed.replace(/[^a-z0-9-]/g, '');
  const compact = stripped.replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  return clampLength(compact, FIELD_LIMITS.postCategory);
};

const sanitizeBody = (value: string) =>
  clampLength(stripControlChars(value, true).trim(), FIELD_LIMITS.postBody);

const sanitizeCommentText = (value: string) =>
  clampLength(normalizeSingleLine(value), FIELD_LIMITS.comment);

const sanitizeUsername = (value: string) =>
  clampLength(normalizeSingleLine(value), FIELD_LIMITS.username);

const sanitizeFullName = (value: string) =>
  clampLength(normalizeSingleLine(value), FIELD_LIMITS.fullName);

const sanitizeEmail = (value: string) =>
  clampLength(normalizeSingleLine(value).toLowerCase(), FIELD_LIMITS.email);

const sanitizeIdentifier = (value: string) =>
  clampLength(normalizeSingleLine(value), FIELD_LIMITS.identifier);

const sanitizePassword = (value: string) =>
  clampLength(stripControlChars(value, true), FIELD_LIMITS.password);

const sanitizeSocialUrl = (value: string) => {
  const cleaned = clampLength(stripControlChars(value), FIELD_LIMITS.socialUrl).trim();
  if (!cleaned) {
    return '';
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(cleaned) && !/^https?:/i.test(cleaned)) {
    return '';
  }
  return cleaned;
};

const sanitizePostPayload = (payload: CreatePostPayload): CreatePostPayload => ({
  ...payload,
  title: sanitizeTitle(payload.title),
  content: sanitizeBody(payload.content),
  tag: sanitizeTag(payload.tag),
  categorySlug: sanitizeCategorySlug(payload.categorySlug)
});

export {
  FIELD_LIMITS,
  sanitizeTitle,
  sanitizeTag,
  sanitizeCategorySlug,
  sanitizeBody,
  sanitizeCommentText,
  sanitizeUsername,
  sanitizeFullName,
  sanitizeEmail,
  sanitizeIdentifier,
  sanitizePassword,
  sanitizeSocialUrl,
  sanitizePostPayload
};
