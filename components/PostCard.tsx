import React, { useState } from 'react';
import { Post, Comment } from '../types';
import type { Locale, Translate } from '../i18n';
import { Brain, Heart, MessageCircle, Share2, Trash2, RefreshCw, Send, MoreHorizontal, Hash } from 'lucide-react';
import AvatarBadge from './AvatarBadge';
import { FIELD_LIMITS } from '../utils/security';
import { formatRelativeTime } from '../utils/date';

interface PostCardProps {
  post: Post;
  likeCount?: number;
  isLiked?: boolean;
  onToggleLike?: () => void;
  likeDisabled?: boolean;
  canDelete?: boolean;
  deletePending?: boolean;
  onDelete?: () => Promise<void> | void;
  isHighlighted?: boolean;
  now: number;
  comments: Comment[];
  onAddComment?: (text: string) => Promise<void> | void;
  commentPending?: boolean;
  locale: Locale;
  t: Translate;
  onClick?: () => void;
  isDetailView?: boolean;
  onRepost?: () => void;
  repostDisabled?: boolean;
  isReposted?: boolean;
  repostCount?: number;
  onShare?: () => void;
  commentCount?: number;
  // Comment interaction handlers
  onToggleCommentLike?: (commentId: string) => void;
  onAddCommentReply?: (commentId: string, text: string) => Promise<void> | void;
  onLoadReplies?: (commentId: string) => Promise<void> | void;
  commentLikePending?: Record<string, boolean>;
  commentReplyPending?: Record<string, boolean>;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  likeCount,
  isLiked,
  onToggleLike,
  likeDisabled,
  canDelete,
  deletePending,
  onDelete,
  isHighlighted,
  now,
  comments,
  onAddComment,
  commentPending,
  locale,
  t,
  onClick,
  isDetailView = false,
  onRepost,
  repostDisabled,
  isReposted,
  repostCount,
  onShare,
  commentCount,
  onToggleCommentLike,
  onAddCommentReply,
  onLoadReplies,
  commentLikePending = {},
  commentReplyPending = {}
}) => {
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [loadingReplies, setLoadingReplies] = useState<Set<string>>(new Set());
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuOpen]);

  const handleToggleReplies = async (commentId: string) => {
    if (expandedComments.has(commentId)) {
      // Collapse
      const next = new Set(expandedComments);
      next.delete(commentId);
      setExpandedComments(next);
    } else {
      // Expand
      const next = new Set(expandedComments);
      next.add(commentId);
      setExpandedComments(next);

      // Trigger lazy load if provided
      if (onLoadReplies) {
        setLoadingReplies(prev => {
          const n = new Set(prev);
          n.add(commentId);
          return n;
        });
        try {
          await onLoadReplies(commentId);
        } finally {
          setLoadingReplies(prev => {
            const n = new Set(prev);
            n.delete(commentId);
            return n;
          });
        }
      }
    }
  };

  const resolvedLiked = isLiked ?? post.isLiked ?? false;
  const resolvedLikeCount = likeCount ?? post.likes;
  const resolvedComments = comments || [];
  const resolvedCommentCount = typeof commentCount === 'number' ? commentCount : resolvedComments.length;
  const avatarSource = post.user.name?.trim() || post.user.handle?.replace(/^@/, '').trim() || 'User';
  const avatarUrl = post.user.avatarUrl?.trim();
  const showDeleteMenu = Boolean(canDelete && onDelete);

  const getAvatarLetters = (value: string) => {
    const compact = value.replace(/\s+/g, '');
    const chars = Array.from(compact);
    const first = chars[0] ?? 'U';
    const last = chars[chars.length - 1] ?? first;
    return `${first}${last}`.toUpperCase();
  };

  const avatarLetters = getAvatarLetters(avatarSource);

  const formatCommentTimestamp = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleString(locale);
  };
  const postTimestamp = formatRelativeTime(post.createdAt, now, t);

  const handleToggleMenu = () => {
    if (!showDeleteMenu) {
      return;
    }
    setMenuOpen((prev) => !prev);
  };

  const handleDeleteClick = () => {
    if (!onDelete || deletePending) {
      return;
    }

    const confirmed = window.confirm(t('postDeleteConfirm'));
    if (!confirmed) {
      return;
    }

    setMenuOpen(false);
    Promise.resolve(onDelete()).catch(() => {
      // Error is surfaced via parent-level error banners.
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !onAddComment) return;

    if (commentPending || isSubmittingComment) return;

    const text = commentText.trim();
    setIsSubmittingComment(true);

    Promise.resolve(onAddComment(text))
      .then(() => {
        setCommentText('');
      })
      .catch(() => {
        // Error is surfaced via parent-level error banners.
      })
      .finally(() => setIsSubmittingComment(false));
  };

  const shouldShowComments = isDetailView;

  const resolvedRepostDisabled = Boolean(repostDisabled || !onRepost);
  const resolvedReposted = Boolean(isReposted);
  const resolvedRepostCount = typeof repostCount === 'number' ? repostCount : 0;
  const trimmedTitle = post.title?.trim();
  const hasTitle = Boolean(trimmedTitle);
  const mediaItems = (post.media || []).filter((item) => item && item.url);
  const mediaColumns = mediaItems.length > 1 ? 'grid-cols-2' : 'grid-cols-1';

  const ShareGlyph = ({ size = 18 }: { size?: number }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );

  const MoreVerticalGlyph = ({ size = 16 }: { size?: number }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="currentColor">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  );

  return (
    <article
      className={`post-card ${isDetailView ? 'post-card-detail' : ''} ${isHighlighted ? 'post-card-highlight' : ''} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={(e) => {
        // Prevent navigation if clicking interactive elements
        if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a') || (e.target as HTMLElement).closest('textarea')) return;
        onClick?.();
      }}
    >
      <div className="flex gap-4 relative z-10 px-4 w-full">
        {/* Left: Avatar */}
        <div className="shrink-0">
          <AvatarBadge letters={avatarLetters} size="md" />
        </div>

        {/* Right: Content */}
        <div className="flex-1 min-w-0 w-full">
          {/* Header: Name, Handle, Time */}
          <div className="post-card-header flex justify-between items-start mb-1 relative w-full">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              <span className="font-bold text-[15px] truncate shrink-0">{post.user.name}</span>
              {post.user.verified && (
                <span className="text-[#1d9bf0] shrink-0" title="Verified">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.97-.81-4.01s-2.62-1.27-4.01-.81c-.67-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.97-.2-4.01.81s-1.27 2.62-.81 4.01c-1.31.67-2.19 1.91-2.19 3.34s.88 2.67 2.19 3.34c-.46 1.39-.2 2.97.81 4.01s2.62 1.27 4.01.81c.67 1.31 1.91 2.19 3.34 2.19s2.67-.88 3.34-2.19c1.39.46 2.97.2 4.01-.81s1.27-2.62.81-4.01c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.35-6.2 6.76z" />
                  </svg>
                </span>
              )}
              <span className="text-[var(--text-secondary)] text-[15px] truncate shrink-0">@{post.user.handle?.replace('@', '')}</span>
              <span className="text-[var(--text-secondary)] text-[15px] shrink-0">·</span>
              <span className="text-[var(--text-secondary)] text-[15px] hover:underline cursor-pointer truncate">{postTimestamp}</span>
            </div>
            {showDeleteMenu && (
              <div className="post-card-delete relative flex items-center justify-end" ref={menuRef}>
                <button
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                  className="delete-trigger flex items-center justify-center text-[var(--text-secondary)] hover:bg-[rgba(29,155,240,0.1)] hover:text-[#1d9bf0] p-2 rounded-full transition-colors"
                  style={{ background: 'none', border: 'none', outline: 'none', boxShadow: 'none' }}
                  title="More actions"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                  </svg>
                </button>
                {menuOpen && (
                  <div
                    className="absolute right-0 top-full mt-1 bg-white border border-[var(--border-color)] rounded-xl shadow-[0_0_15px_rgba(0,0,0,0.1)] py-1 min-w-[160px] z-50 overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteClick(); }}
                      disabled={deletePending}
                      className="w-full px-4 py-2.5 text-left text-[15px] font-bold text-red-600 hover:bg-slate-50 flex items-center gap-3 disabled:opacity-50"
                    >
                      {deletePending ? <RefreshCw size={18} className="animate-spin" /> : <Trash2 size={18} />}
                      <span>{t('postDeleteAction') || 'Delete'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Post Text */}
          {hasTitle && <div className="font-bold text-[15px] mb-1">{trimmedTitle}</div>}
          <div className="text-[15px] text-[#0f1419] leading-normal whitespace-pre-wrap break-words">
            {post.content}
          </div>

          {mediaItems.length > 0 && (
            <div className={`mt-3 grid ${mediaColumns} gap-2 overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-2`}>
              {mediaItems.map((item, index) => (
                <div key={`${item.url}-${index}`} className="relative overflow-hidden rounded-xl">
                  <img
                    src={item.url}
                    alt={item.name || 'Post media'}
                    className="w-full h-full object-cover aspect-[4/3]"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Category/Tag Chips */}
          {(post.category || post.tag) && (
            <div className="mt-3 flex flex-wrap gap-2 items-center">
              {post.tag && <span className="text-[#1d9bf0] text-[15px] cursor-pointer hover:underline">#{post.tag}</span>}
              {post.category && (
                <span className="text-[#1d9bf0] text-[15px] cursor-pointer hover:underline">#{post.category}</span>
              )}
            </div>
          )}

          {/* Actions Footer */}
          <div className="action-bar flex items-center gap-8 mt-3 max-w-[425px]">
            {/* Comment */}
            <button
              className="action-pill comment flex items-center gap-2 text-[var(--text-secondary)]"
              onClick={(e) => { e.stopPropagation(); onClick?.(); }}
            >
              <MessageCircle size={16} />
              <span className="text-[13px]">{resolvedCommentCount > 0 ? resolvedCommentCount : ''}</span>
            </button>

            {/* Repost */}
            <button
              className={`action-pill repost flex items-center gap-2 ${resolvedReposted ? 'text-[#00ba7c]' : 'text-[var(--text-secondary)]'}`}
              onClick={(e) => { e.stopPropagation(); onRepost?.(); }}
              disabled={resolvedRepostDisabled}
            >
              <Hash size={16} />
              <span className="text-[13px]">{resolvedRepostCount > 0 ? resolvedRepostCount : ''}</span>
            </button>

            {/* Like */}
            <button
              className={`action-pill like flex items-center gap-2 ${resolvedLiked ? 'text-[#f91880]' : 'text-[var(--text-secondary)]'}`}
              onClick={(e) => { e.stopPropagation(); onToggleLike && onToggleLike(); }}
              disabled={likeDisabled}
            >
              <Heart size={16} fill={resolvedLiked ? 'currentColor' : 'none'} />
              <span className="text-[13px]">{resolvedLikeCount > 0 ? resolvedLikeCount : ''}</span>
            </button>

            {/* Share */}
            <button
              className="action-pill share-only flex items-center justify-center text-[var(--text-secondary)]"
              onClick={(e) => { e.stopPropagation(); onShare?.(); }}
            >
              <ShareGlyph size={16} />
            </button>
          </div>
          {/* Expanded Comments Section */}
          {shouldShowComments && (
            <div className="mt-3 pt-3 border-t border-[var(--border-color)]" onClick={e => e.stopPropagation()}>
              <div className="flex gap-3 mb-4 items-center">
                <AvatarBadge letters={avatarLetters} size="sm" />
                <div className="flex-1 flex items-center gap-2">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t('postReplyPlaceholder') || 'Post your reply'}
                    className="flex-1 detail-comment-input outline-none resize-none"
                    rows={1}
                    disabled={commentPending}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = 'auto';
                      target.style.height = `${target.scrollHeight}px`;
                    }}
                  />
                  <button
                    onClick={handleCommentSubmit}
                    disabled={!commentText.trim() || commentPending}
                    className="bg-[#cfd9de] hover:bg-[#bdc5c9] text-white px-5 py-2 rounded-full text-sm font-bold disabled:opacity-50 transition-colors"
                    style={{ backgroundColor: commentText.trim() ? 'var(--text-primary)' : '#808080' }}
                  >
                    {commentPending ? '...' : (t('postReplyButton') || 'Reply')}
                  </button>
                </div>
              </div>

              <div className="space-y-4 pl-0">
                {resolvedComments.map(comment => (
                  <div key={comment.id} className="flex gap-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="shrink-0 mt-0.5">
                      <AvatarBadge letters={comment.user?.name ? getAvatarLetters(comment.user.name) : '?'} size="sm" />
                    </div>
                    <div className="flex-1">
                      <div className="flex gap-2 items-center text-[var(--text-secondary)]">
                        <span className="font-bold text-[var(--text-primary)] text-sm">{comment.user?.name || 'User'}</span>
                        {comment.user.verified && (
                          <span className="verified-badge-inline" title="Verified">
                            <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        )}
                        <span className="text-xs">{formatCommentTimestamp(comment.createdAt)}</span>
                      </div>
                      <p className="text-[var(--text-primary)] mt-0.5">{comment.text}</p>

                      {/* Comment Actions: Like & Reply */}
                      <div className="flex items-center gap-4 mt-2 text-[var(--text-secondary)]">
                        {/* Like Button */}
                        <button
                          className={`group flex items-center gap-1.5 text-xs transition-colors ${comment.isLiked ? 'text-[var(--like-accent)]' : 'hover:text-[var(--like-accent)]'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleCommentLike?.(comment.id);
                          }}
                          disabled={commentLikePending[comment.id]}
                        >
                          <Heart
                            size={14}
                            fill={comment.isLiked ? 'currentColor' : 'none'}
                            className={commentLikePending[comment.id] ? 'animate-pulse' : ''}
                          />
                          <span>{(comment.likesCount ?? 0) > 0 ? comment.likesCount : ''}</span>
                        </button>

                        {/* Reply Button */}
                        <button
                          className={`group flex items-center gap-1.5 text-xs transition-colors ${replyingToId === comment.id ? 'text-[var(--comment-accent)]' : 'hover:text-[var(--comment-accent)]'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (replyingToId === comment.id) {
                              setReplyingToId(null);
                              setReplyText('');
                            } else {
                              setReplyingToId(comment.id);
                              setReplyText('');
                            }
                          }}
                        >
                          <MessageCircle size={14} />
                          <span>{t('commentReply') || 'Reply'}</span>
                        </button>
                      </div>

                      {/* Reply Input */}
                      {replyingToId === comment.id && (
                        <div className="mt-3 flex gap-2 items-start">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={t('commentReplyPlaceholder') || 'Write a reply...'}
                            className="flex-1 input-clean text-[var(--text-primary)] text-xs rounded-full px-3 py-1.5 outline-none"
                            disabled={commentReplyPending[comment.id]}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (replyText.trim() && onAddCommentReply) {
                                Promise.resolve(onAddCommentReply(comment.id, replyText.trim()))
                                  .then(() => {
                                    setReplyText('');
                                    setReplyingToId(null);
                                  })
                                  .catch(() => { });
                              }
                            }}
                            disabled={!replyText.trim() || commentReplyPending[comment.id]}
                            className="btn-premium px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                          >
                            {commentReplyPending[comment.id] ? '...' : (t('send') || 'Send')}
                          </button>
                        </div>
                      )}

                      {/* Nested Replies Toggle & List */}
                      <div className="mt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleReplies(comment.id);
                          }}
                          className="view-replies-btn"
                        >
                          {loadingReplies.has(comment.id) ? (
                            <>
                              <RefreshCw size={10} className="animate-spin" /> Loading replies...
                            </>
                          ) : (
                            expandedComments.has(comment.id)
                              ? 'Hide replies'
                              : ((comment.replyCount || (comment.replies?.length ?? 0)) > 0
                                ? `View ${comment.replyCount || comment.replies!.length} replies`
                                : 'View replies')
                          )}
                        </button>

                        {expandedComments.has(comment.id) && comment.replies && comment.replies.length > 0 && (
                          <div className="mt-3 pl-4 border-l-2 border-[var(--border-color)] space-y-3">
                            {comment.replies.map(reply => (
                              <div key={reply.id} className="flex gap-2 text-xs">
                                <div className="shrink-0">
                                  <AvatarBadge letters={reply.user?.name ? getAvatarLetters(reply.user.name) : '?'} size="xs" />
                                </div>
                                <div>
                                  <div className="flex gap-1.5 items-center text-[var(--text-secondary)]">
                                    <span className="font-semibold text-[var(--text-primary)]">{reply.user?.name || 'User'}</span>
                                    {reply.user.verified && (
                                      <span className="verified-badge-inline" title="Verified" style={{ width: '10px', height: '10px' }}>
                                        <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                          <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                      </span>
                                    )}
                                    <span className="text-[10px]">{formatCommentTimestamp(reply.createdAt)}</span>
                                  </div>
                                  <p className="text-[var(--text-primary)] mt-0.5">{reply.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {expandedComments.has(comment.id) && (!comment.replies || comment.replies.length === 0) && !loadingReplies.has(comment.id) && (
                          <div className="mt-2 text-xs text-[var(--text-secondary)] italic pl-4">
                            No replies yet.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;
