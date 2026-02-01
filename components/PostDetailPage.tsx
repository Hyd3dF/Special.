import React, { useEffect, useState } from 'react';
import { Post, Comment } from '../types';
import type { Locale, Translate } from '../i18n';
import PostCard from './PostCard';
import { ArrowLeft } from 'lucide-react';

interface PostDetailPageProps {
    post: Post;
    onBack: () => void;
    currentUserId: string;
    likesByPostId: Record<string, { count: number; liked: boolean }>;
    likePendingIds: Record<string, boolean>;
    onToggleLike: (postId: string) => void;
    // Comments are fetched here or passed?
    // Ideally, valid "likes" and such state are passed from App.tsx to keep sync.
    // We can fetch comments here freshly or receive them.
    // Use App.tsx's handler for adding comments to keep global state sync if possible,
    // or handle locally but that might desync feed.
    // For simplicity, let's accept handlers that App already uses.
    onAddComment: (postId: string, text: string) => Promise<void> | void;
    commentPending: boolean;
    canDelete: boolean;
    deletePending: boolean;
    onDelete: () => Promise<void> | void;
    now: number;
    locale: Locale;
    t: Translate;
    comments?: Comment[];
    commentCount?: number;
    onRepost?: (postId: string) => void;
    repostPending?: boolean;
    isReposted?: boolean;
    repostCount?: number;
    onShare?: (postId: string) => void;
    onToggleCommentLike?: (commentId: string) => void;
    onAddCommentReply?: (commentId: string, text: string) => Promise<void> | void;
    onLoadReplies?: (commentId: string) => Promise<void> | void;
    commentLikePending?: Record<string, boolean>;
    commentReplyPending?: Record<string, boolean>;
}

const PostDetailPage: React.FC<PostDetailPageProps> = ({
    post,
    onBack,
    likesByPostId,
    likePendingIds,
    onToggleLike,
    onAddComment,
    commentPending,
    canDelete,
    deletePending,
    onDelete,
    now,
    locale,
    t,
    comments: initialComments = [],
    commentCount,
    onRepost,
    repostPending,
    isReposted,
    repostCount,

    onShare,
    onToggleCommentLike,
    onAddCommentReply,
    onLoadReplies,
    commentLikePending,
    commentReplyPending
}) => {
    // If we have initial comments passed, use them, but we still fetch fresh ones.
    const [comments, setComments] = useState<Comment[]>(initialComments);
    // Sync with parent comments (App.tsx manages the source of truth)
    useEffect(() => {
        if (initialComments) {
            setComments(initialComments);
        }
    }, [initialComments]);

    const handleLocalAddComment = async (postId: string, text: string) => {
        await onAddComment(postId, text);
    };

    const likeState = likesByPostId[post.id];

    return (
        <div className="animate-slide-up">
            {/* Header */}
            <div className="sticky top-0 z-40 bg-[var(--bg-base)]/85 backdrop-blur-md border-b border-[var(--border-color)] px-4 h-[53px] flex items-center gap-4">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-[var(--bg-hover)] transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <h2 className="font-bold text-lg">{t('postTitle') || 'Post'}</h2>
            </div>

            <div className="min-h-screen pb-20">
                <PostCard
                    post={post}
                    likeCount={likeState?.count ?? post.likes}
                    isLiked={likeState?.liked ?? false}
                    likeDisabled={likePendingIds[post.id]}
                    onToggleLike={() => onToggleLike(post.id)}
                    onRepost={() => onRepost?.(post.id)}
                    repostDisabled={repostPending}
                    isReposted={isReposted}
                    repostCount={repostCount}
                    comments={comments}
                    commentCount={commentCount}
                    onAddComment={(text) => handleLocalAddComment(post.id, text)}
                    commentPending={commentPending}
                    onToggleCommentLike={onToggleCommentLike}
                    onAddCommentReply={onAddCommentReply}
                    onLoadReplies={onLoadReplies}
                    commentLikePending={commentLikePending}
                    commentReplyPending={commentReplyPending}
                    canDelete={canDelete}
                    deletePending={deletePending}
                    onDelete={onDelete}
                    now={now}
                    locale={locale}
                    t={t}
                    isDetailView={true}
                    onClick={() => { }} // No-op for detail view
                    onShare={() => onShare?.(post.id)}
                />


            </div>
        </div>
    );
};

export default PostDetailPage;
