import type { Locale, Translate } from '../i18n';
import type { Post } from '../types';
import { searchPosts } from '../nocodb';
import { mapPostRecord } from './recordMappers';
import { rankPostResults } from './postSearchRanking';

const searchPostResults = async (
  query: string,
  locale: Locale,
  t: Translate,
  limit = 25,
  offset = 0,
  viewerId?: string
): Promise<Post[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const records = await searchPosts(safeQuery, limit, offset, viewerId);
  const posts = records.map((record) => mapPostRecord(record, locale, t));
  return rankPostResults(posts, safeQuery);
};

export { searchPostResults };
