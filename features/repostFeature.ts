import type { RepostHighlight } from '../types';
import type { NocoRepostHighlight } from '../nocodb';
import { createRepostHighlights, listRepostHighlights, listRepostCounts } from '../nocodb';
import { getDayKey } from '../utils/repostAlgorithm';

type RepostTarget = {
  userId: string;
  username?: string;
};

type RepostCreatePayload = {
  postId: string;
  reposterId: string;
  reposterUsername: string;
};

type RepostCreateResult = {
  ok: boolean;
  postId: string;
  reposterId: string;
  highlightDay: string;
  createdCount: number;
  skippedCount: number;
  failedCount?: number;
  created?: RepostHighlight[];
  targets?: RepostTarget[];
};

const mapRepostHighlightRecord = (record: NocoRepostHighlight): RepostHighlight => {
  const postId = String(record.post_id || '').trim();
  const reposterId = String(record.reposter_id || '').trim();
  const targetUserId = String(record.target_user_id || '').trim();
  const reposterUsername = record.reposter_username?.trim() || '';
  const targetUsername = record.target_username?.trim() || '';
  const createdAt = record.created_or || record.updated_or || '';
  const highlightDay = record.highlight_day?.trim() || (createdAt ? getDayKey(createdAt) : '');
  const id = String(record.or || record.Id || `${postId}-${targetUserId || targetUsername || 'repost'}`);

  return {
    id,
    postId,
    reposterId,
    reposterUsername: reposterUsername || undefined,
    targetUserId,
    targetUsername: targetUsername || undefined,
    highlightDay: highlightDay || undefined,
    createdAt: createdAt || undefined
  };
};

const loadRepostHighlightsForUser = async (targetUserId: string) => {
  const safeTargetUserId = targetUserId.trim();
  if (!safeTargetUserId) {
    return [];
  }
  const records = await listRepostHighlights({ targetUserId: safeTargetUserId, limit: 500 });
  return records.map(mapRepostHighlightRecord);
};

const loadRepostHistoryForUser = async (reposterId: string, highlightDay?: string) => {
  const safeReposterId = reposterId.trim();
  if (!safeReposterId) {
    return [];
  }
  const records = await listRepostHighlights({
    reposterId: safeReposterId,
    highlightDay: highlightDay ? highlightDay.trim() : undefined,
    limit: 500
  });
  return records.map(mapRepostHighlightRecord);
};

const loadRepostCounts = async (postIds?: string[]) => {
  return listRepostCounts(postIds);
};

const loadRepostTargetsForPost = async (postId: string, reposterId: string) => {
  const safePostId = postId.trim();
  const safeReposterId = reposterId.trim();
  if (!safePostId || !safeReposterId) {
    return [];
  }
  const records = await listRepostHighlights({
    postId: safePostId,
    reposterId: safeReposterId,
    limit: 1000
  });
  return records.map(mapRepostHighlightRecord);
};

const requestRepost = async (payload: RepostCreatePayload): Promise<RepostCreateResult> => {
  const result = await createRepostHighlights(payload);
  const created = Array.isArray(result.created)
    ? result.created.map(mapRepostHighlightRecord)
    : undefined;
  return {
    ...result,
    created
  };
};

export {
  loadRepostHighlightsForUser,
  loadRepostHistoryForUser,
  loadRepostCounts,
  loadRepostTargetsForPost,
  requestRepost,
  mapRepostHighlightRecord,
  type RepostCreatePayload,
  type RepostCreateResult,
  type RepostTarget
};
