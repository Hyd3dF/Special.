import type { Translate } from '../i18n';
import type { NocoUser } from '../nocodb';
import { searchProfiles as searchProfilesApi } from '../nocodb';
import { getAvatarLetters } from '../utils/recordMappers';

type ProfileSearchResult = {
  id: string;
  name: string;
  handle: string;
  avatarLetters: string;
};

const buildProfileId = (record: NocoUser, index: number) =>
  String(record.or || record.Id || record.username || record.email || `profile-${index}`);

const mapProfileRecord = (record: NocoUser, index: number, t: Translate): ProfileSearchResult => {
  const name = record.full_name?.trim() || record.username?.trim() || record.email?.trim() || t('userAnonymous');
  const username = record.username?.trim();
  const handle = username ? `@${username}` : `@${t('userAnonymousHandle')}`;
  return {
    id: buildProfileId(record, index),
    name,
    handle,
    avatarLetters: getAvatarLetters(record)
  };
};

const searchProfiles = async (
  query: string,
  limit: number,
  offset: number,
  t: Translate
): Promise<ProfileSearchResult[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) {
    return [];
  }

  const safeLimit = Math.max(0, Math.floor(limit));
  const safeOffset = Math.max(0, Math.floor(offset));
  const records = await searchProfilesApi(safeQuery, safeLimit, safeOffset);
  return records.map((record, index) => mapProfileRecord(record, index, t));
};

export { searchProfiles, type ProfileSearchResult };
