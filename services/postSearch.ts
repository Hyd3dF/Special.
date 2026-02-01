import type { Locale, Translate } from '../i18n';
import type { NocoPost } from '../nocodb';
import { searchPosts as searchPostsApi } from '../nocodb';
import { mapPostRecord } from '../utils/recordMappers';

type PostSearchResult = {
  id: string;
  title: string;
  tag: string;
  excerpt: string;
  author: string;
  handle: string;
  timestamp: string;
};

const normalizeExcerpt = (value: string, maxLength = 160) => {
  if (!value) {
    return '';
  }

  const compact = value.replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLength) {
    return compact;
  }
  return `${compact.slice(0, maxLength).trim()}...`;
};

const mapPostRecordForSearch = (record: NocoPost, locale: Locale, t: Translate): PostSearchResult => {
  const mapped = mapPostRecord(record, locale, t);
  return {
    id: mapped.id,
    title: mapped.title,
    tag: mapped.tag,
    excerpt: normalizeExcerpt(mapped.content),
    author: mapped.user.name,
    handle: mapped.user.handle,
    timestamp: mapped.timestamp
  };
};

const searchPosts = async (
  query: string,
  limit: number,
  offset: number,
  locale: Locale,
  t: Translate,
  viewerId?: string
): Promise<PostSearchResult[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const safeLimit = Math.max(0, Math.floor(limit));
  const safeOffset = Math.max(0, Math.floor(offset));
  const records = await searchPostsApi(safeQuery, safeLimit, safeOffset, viewerId);
  return records.map((record) => mapPostRecordForSearch(record, locale, t));
};

export { searchPosts, type PostSearchResult };
