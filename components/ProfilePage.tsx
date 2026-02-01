import React from 'react';
import type { Locale, Translate } from '../i18n';
import type { Post, ProfileResult } from '../types';
import type { LikeState } from '../utils/recordMappers';
import type { PremiumSubscriptionInfo } from '../utils/subscription';
import AvatarBadge from './AvatarBadge';
import PostCard from './PostCard';
import { ChevronDown, Lock, Settings } from 'lucide-react';

type ProfileSocialItem = {
  key: string;
  label: string;
  href: string;
  icon: React.ElementType;
};

type ProfilePageProps = {
  t: Translate;
  locale: Locale;
  profileHeading: string;
  profileHandle: string;
  profileFollowingCount: number;
  profileFollowersCount: number;
  profileSocialItems: ProfileSocialItem[];
  profileAvatarLetters: string;
  isOwnProfile: boolean;
  isProfileVerified: boolean;
  subscriptionInfo?: PremiumSubscriptionInfo;
  selectedProfile: ProfileResult | null;
  selectedProfileFollowRecord: unknown;
  selectedProfileFollowPending: boolean;
  onToggleFollow: (profile: ProfileResult) => void;
  onStartChat: (profile: ProfileResult) => void;
  onOpenSettings: () => void;
  onOpenPrivacySettings: () => void;
  onBack: () => void;
  profileTab: 'posts' | 'likes';
  onTabChange: (tab: 'posts' | 'likes') => void;
  selectedProfileIsPrivate: boolean;
  viewerIsFollowing: boolean;
  isLoadingPrivacy: boolean;
  posts: Post[];
  likesByPostId: Record<string, LikeState>;
  commentCountsByPostId: Record<string, number>;
  repostCountsByPostId: Record<string, number>;
  repostedEverPostIds: Set<string>;
  commentPendingIds: Record<string, boolean>;
  commentLikePendingIds: Record<string, boolean>;
  commentReplyPendingIds: Record<string, boolean>;
  likePendingIds: Record<string, boolean>;
  deletePendingIds: Record<string, boolean>;
  onToggleLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => Promise<void> | void;
  onToggleCommentLike: (commentId: string) => void;
  onAddCommentReply: (commentId: string, text: string) => Promise<void> | void;
  onLoadReplies: (commentId: string) => Promise<void> | void;
  onDeletePost: (postId: string) => Promise<void> | void;
  isPostOwned: (post: Post) => boolean;
  relativeNow: number;
  onPostClick: (post: Post) => void;
  onShare: (postId: string) => void;
};

const ProfilePage: React.FC<ProfilePageProps> = ({
  t,
  locale,
  profileHeading,
  profileHandle,
  profileFollowingCount,
  profileFollowersCount,
  profileSocialItems,
  profileAvatarLetters,
  isOwnProfile,
  isProfileVerified,
  subscriptionInfo,
  selectedProfile,
  selectedProfileFollowRecord,
  selectedProfileFollowPending,
  onToggleFollow,
  onStartChat,
  onOpenSettings,
  onOpenPrivacySettings,
  onBack,
  profileTab,
  onTabChange,
  selectedProfileIsPrivate,
  viewerIsFollowing,
  isLoadingPrivacy,
  posts,
  likesByPostId,
  commentCountsByPostId,
  repostCountsByPostId,
  repostedEverPostIds,
  commentPendingIds,
  commentLikePendingIds,
  commentReplyPendingIds,
  likePendingIds,
  deletePendingIds,
  onToggleLike,
  onRepost,
  onAddComment,
  onToggleCommentLike,
  onAddCommentReply,
  onLoadReplies,
  onDeletePost,
  isPostOwned,
  relativeNow,
  onPostClick,
  onShare
}) => {
  const cycleLabel = subscriptionInfo?.cycle === 'monthly'
    ? 'Monthly'
    : subscriptionInfo?.cycle === 'yearly'
      ? 'Yearly'
      : '';
  const expiresLabel = subscriptionInfo?.expiresAt
    ? new Date(subscriptionInfo.expiresAt).toLocaleDateString(locale)
    : '';
  const subscriptionText = isOwnProfile && subscriptionInfo?.isActive
    ? `Premium active${expiresLabel ? ` until ${expiresLabel}` : ''}${cycleLabel ? ` (${cycleLabel})` : ''}`
    : '';
  const hasSubscriptionText = Boolean(subscriptionText);

  return (
    <div className="flex flex-col bg-white">
      {/* Stick Header Like Twitter */}
      <div className="flex items-center gap-6 px-4 py-2 border-b border-[var(--border-color)] bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <button onClick={onBack} className="hover:bg-gray-100 p-2 rounded-full transition-all">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z" />
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-xl text-[var(--text-primary)] truncate">{profileHeading}</h2>
          <p className="text-[13px] text-[var(--text-secondary)]">{posts.length} posts</p>
        </div>
      </div>

      <div className="profile-hero"></div>

      <div className="profile-card -mt-[75px] relative z-10 px-4">
        {/* Avatar and Buttons Section */}
        <div className="flex justify-between items-end mb-4">
          <div className="avatar-ring bg-white p-1 rounded-full border-4 border-white shadow-sm overflow-hidden w-[140px] h-[140px] flex items-center justify-center">
            <AvatarBadge letters={profileAvatarLetters} size="lg" className="!w-full !h-full !text-4xl" />
          </div>
          <div className="flex gap-2 mb-2">
            {isOwnProfile ? (
              <>
                <button
                  onClick={onOpenSettings}
                  className="rounded-full border border-[var(--border-color)] px-4 py-[7px] text-[15px] font-bold hover:bg-gray-100 transition-all"
                >
                  Edit profile
                </button>
                <button
                  onClick={onOpenPrivacySettings}
                  className="rounded-full border border-[var(--border-color)] p-[7px] text-[15px] hover:bg-gray-100 transition-all"
                  title={t('profilePrivacyTitle')}
                >
                  <Settings size={20} />
                </button>
              </>
            ) : (
              <>
                <button
                  className={`rounded-full px-5 py-2 text-[15px] font-bold transition-all ${selectedProfileFollowRecord ? 'border border-[var(--border-color)] hover:bg-gray-100' : 'bg-[#0f1419] text-white hover:bg-[#272c30]'} ${selectedProfileFollowPending ? 'opacity-60 cursor-not-allowed' : ''}`}
                  onClick={() => {
                    if (selectedProfile) {
                      onToggleFollow(selectedProfile);
                    }
                  }}
                  disabled={selectedProfileFollowPending}
                >
                  {selectedProfileFollowRecord ? 'Following' : 'Follow'}
                </button>
                <button
                  className="rounded-full border border-[var(--border-color)] px-5 py-2 text-[15px] font-bold hover:bg-gray-100 transition-all"
                  onClick={() => {
                    if (selectedProfile) {
                      onStartChat(selectedProfile);
                    }
                  }}
                >
                  Mesaj
                </button>
              </>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="space-y-1 mb-4">
          <h1 className="text-xl font-extrabold leading-tight flex items-center gap-1">
            {profileHeading}
            {isProfileVerified && (
              <span className="text-[#1d9bf0]" title="Verified">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.97-.81-4.01s-2.62-1.27-4.01-.81c-.67-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.97-.2-4.01.81s-1.27 2.62-.81 4.01c-1.31.67-2.19 1.91-2.19 3.34s.88 2.67 2.19 3.34c-.46 1.39-.2 2.97.81 4.01s2.62 1.27 4.01.81c.67 1.31 1.91 2.19 3.34 2.19s2.67-.88 3.34-2.19c1.39.46 2.97.2 4.01-.81s1.27-2.62.81-4.01c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.35-6.2 6.76z" />
                </svg>
              </span>
            )}
          </h1>
          <p className="text-[var(--text-secondary)] text-[15px]">{profileHandle}</p>
          {hasSubscriptionText && (
            <div className="text-[13px] text-[#1d9bf0] font-medium mt-1">{subscriptionText}</div>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-5 text-[15px] mb-4">
          <span className="hover:underline cursor-pointer"><span className="font-bold text-[var(--text-primary)]">{profileFollowingCount}</span> <span className="text-[var(--text-secondary)]">Following</span></span>
          <span className="hover:underline cursor-pointer"><span className="font-bold text-[var(--text-primary)]">{profileFollowersCount}</span> <span className="text-[var(--text-secondary)]">Followers</span></span>
        </div>

        {/* Social Links */}
        {profileSocialItems.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[var(--text-secondary)] text-[15px] mb-4">
            {profileSocialItems.map((item) => (
              <a key={item.key} href={item.href} target="_blank" rel="noreferrer" className="text-[#1d9bf0] hover:underline flex items-center gap-1">
                <item.icon size={16} /> {item.label}
              </a>
            ))}
          </div>
        )}

        {/* New Tab System Like Twitter */}
        {(!selectedProfileIsPrivate || viewerIsFollowing || isOwnProfile) ? (
          <div className="flex border-b border-[var(--border-color)] -mx-4 mt-2">
            <button
              onClick={() => onTabChange('posts')}
              className={`flex-1 py-4 text-[15px] font-bold transition-all relative ${profileTab === 'posts' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-gray-100'}`}
            >
              Posts
              {profileTab === 'posts' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-[#1d9bf0] rounded-full" />}
            </button>
            <button
              onClick={() => onTabChange('likes')}
              className={`flex-1 py-4 text-[15px] font-bold transition-all relative ${profileTab === 'likes' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-gray-100'}`}
            >
              Likes
              {profileTab === 'likes' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-[#1d9bf0] rounded-full" />}
            </button>
          </div>
        ) : (
          <div className="mt-2 border-t border-[var(--border-color)]" />
        )}
      </div>
      {isLoadingPrivacy ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--accent-primary)] border-t-transparent"></div>
        </div>
      ) : (!selectedProfileIsPrivate || viewerIsFollowing || isOwnProfile) ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              likeCount={likesByPostId[post.id]?.count ?? post.likes}
              isLiked={likesByPostId[post.id]?.liked ?? false}
              likeDisabled={Boolean(likePendingIds[post.id])}
              onToggleLike={() => onToggleLike(post.id)}
              onRepost={() => onRepost(post.id)}
              repostDisabled={false}
              isReposted={repostedEverPostIds.has(post.id)}
              repostCount={repostCountsByPostId[post.id] ?? 0}
              comments={[]}
              commentCount={commentCountsByPostId[post.id] ?? 0}
              onAddComment={(text) => onAddComment(post.id, text)}
              commentPending={Boolean(commentPendingIds[post.id])}
              onToggleCommentLike={onToggleCommentLike}
              onAddCommentReply={onAddCommentReply}
              commentLikePending={commentLikePendingIds}
              commentReplyPending={commentReplyPendingIds}
              canDelete={isPostOwned(post)}
              deletePending={Boolean(deletePendingIds[post.id])}
              onDelete={() => onDeletePost(post.id)}
              now={relativeNow}
              locale={locale}
              t={t}
              onLoadReplies={onLoadReplies}
              onClick={() => onPostClick(post)}
              onShare={() => onShare(post.id)}
            />
          ))}
        </div>
      ) : (
        <div className="surface-card p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--bg-active)] mb-4">
            <Lock size={32} className="text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{t('profilePrivateBanner')}</h3>
          <p className="text-[var(--text-secondary)] max-w-sm mx-auto">{t('profilePrivateBannerDesc')}</p>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;





