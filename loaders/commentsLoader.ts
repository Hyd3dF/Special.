import type { Comment, CommentReply } from '../types';
import type { Translate } from '../i18n';
import {
  listCommentLikesForIds,
  listCommentReplies,
  listComments,
  type NocoCommentLike
} from '../nocodb';
import { mapCommentRecord } from '../utils/recordMappers';

type CommentLikeState = {
  count: number;
  liked: boolean;
  likeId?: string;
};

type CommentsLoadResult = {
  comments: Comment[];
  commentLikesState: Record<string, CommentLikeState>;
};

const buildCommentLikeState = (
  records: NocoCommentLike[],
  currentUserId?: string
): Record<string, CommentLikeState> => {
  const state: Record<string, CommentLikeState> = {};
  const safeUserId = String(currentUserId || '').trim();

  records.forEach((record) => {
    const commentId = String(record.comment_id || '').trim();
    if (!commentId) {
      return;
    }

    if (!state[commentId]) {
      state[commentId] = { count: 0, liked: false };
    }

    state[commentId].count += 1;

    if (safeUserId) {
      const userId = String(record.user_id || '').trim();
      if (userId && userId === safeUserId) {
        state[commentId].liked = true;
        state[commentId].likeId = String(record.Id || (record as { id?: string }).id || record.or || '');
      }
    }
  });

  return state;
};

export const loadCommentsForPost = async ({
  postId,
  t,
  verifiedUserIds,
  currentUserId
}: {
  postId: string;
  t: Translate;
  verifiedUserIds?: Set<string>;
  currentUserId?: string;
}): Promise<CommentsLoadResult> => {
  const commentsRecords = await listComments({ postId, limit: 1000, offset: 0 });
  const comments = commentsRecords.map((record) =>
    mapCommentRecord(record, t('userAnonymous'), verifiedUserIds)
  );
  comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const commentIds = comments.map((comment) => comment.id).filter(Boolean);

  if (commentIds.length === 0) {
    return { comments, commentLikesState: {} };
  }

  const likeRecords = await listCommentLikesForIds(commentIds, 1000, 0);
  const repliesRecords = await listCommentReplies(undefined, postId, 1000, 0);

  // Map and group replies
  const repliesByParentId: Record<string, CommentReply[]> = {};
  repliesRecords.forEach(record => {
    const parentId = String(record.parent_comment_id || '');
    if (!parentId) return;

    // Map reply manually since mapper might not be exported or we want simple mapping here
    const reply: CommentReply = {
      id: String(record.Id || (record as any).id || record.or || ''),
      parentCommentId: parentId,
      postId: String(record.post_id || ''),
      userId: String(record.user_id || ''),
      username: String(record.username || ''),
      user: {
        name: String(record.username || t('userAnonymous')),
        handle: `@${String(record.username || 'user')}`,
        avatarUrl: undefined,
        verified: verifiedUserIds ? verifiedUserIds.has(String(record.user_id || '')) : false
      },
      text: String(record.reply_text || ''),
      createdAt: String(record.created_or || record.updated_or || new Date().toISOString())
    };

    if (!repliesByParentId[parentId]) {
      repliesByParentId[parentId] = [];
    }
    repliesByParentId[parentId].push(reply);
  });

  // Sort replies for each comment
  Object.values(repliesByParentId).forEach(list => {
    list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  });

  // Attach replies to comments
  const enhancedComments = comments.map(comment => {
    const replies = repliesByParentId[comment.id] || [];
    return {
      ...comment,
      replies,
      replyCount: replies.length
    };
  });

  return {
    comments: enhancedComments,
    commentLikesState: buildCommentLikeState(likeRecords, currentUserId)
  };
};

export type { CommentLikeState, CommentsLoadResult };
