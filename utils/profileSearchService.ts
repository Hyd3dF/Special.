import type { NocoUser } from '../nocodb';
import { searchProfiles } from '../nocodb';
import type { ProfileResult } from '../types';
import { rankProfileResults } from './profileSearchRanking';

const toProfileResult = (record: NocoUser): ProfileResult => {
  const fullName = record.full_name?.trim() || '';
  const username = record.username?.trim() || '';
  const email = record.email?.trim() || '';
  const createdAt = record.created_or || record.updated_or || undefined;
  const userId = record.or || record.Id || '';
  const idSource = userId || username || email || fullName || `${Date.now()}`;

  return {
    id: String(idSource),
    userId: String(userId || ''),
    fullName,
    username,
    email,
    createdAt
  };
};

const searchProfileResults = async (query: string, limit = 25, offset = 0): Promise<ProfileResult[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const records = await searchProfiles(safeQuery, limit, offset);
  const results = records.map(toProfileResult);
  return rankProfileResults(results, safeQuery);
};

export { searchProfileResults };
