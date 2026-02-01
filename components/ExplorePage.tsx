import React from 'react';
import type { Locale, Translate } from '../i18n';
import type { Post } from '../types';
import type { LikeState } from '../utils/recordMappers';
import PostCard from './PostCard';
import { Search } from 'lucide-react';

type ExplorePageProps = {
  t: Translate;
  locale: Locale;
  posts: Post[];
  likesByPostId: Record<string, LikeState>;
  commentCountsByPostId: Record<string, number>;
  repostCountsByPostId: Record<string, number>;
  repostedEverPostIds: Set<string>;
  likePendingIds: Record<string, boolean>;
  onToggleLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onDeletePost: (postId: string) => Promise<void> | void;
  onPostClick: (post: Post) => void;
  onShare: (postId: string) => void;
  relativeNow: number;
  onOpenSearch: () => void;
};

const ExplorePage: React.FC<ExplorePageProps> = ({
  t,
  locale,
  posts,
  likesByPostId,
  commentCountsByPostId,
  repostCountsByPostId,
  repostedEverPostIds,
  likePendingIds,
  onToggleLike,
  onRepost,
  onDeletePost,
  onPostClick,
  onShare,
  relativeNow,
  onOpenSearch
}) => (
  <div className="flex flex-col">
    {/* Page Header */}
    <header className="px-4 py-4 border-b border-[var(--border-color)] bg-white/80 backdrop-blur-md sticky top-0 z-10">
      <h1 className="text-xl font-extrabold text-[var(--text-primary)]">
        {t('navExplore')}
      </h1>
    </header>

    {/* Vertical Post List */}
    <div className="flex flex-col">
      {/* Strict deduplication to fix the "shown twice" bug */}
      {Array.from(new Map(posts.map(post => [post.id, post])).values()).map((post) => (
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
          onDelete={() => onDeletePost(post.id)}
          now={relativeNow}
          comments={[]}
          commentCount={commentCountsByPostId[post.id] ?? 0}
          locale={locale}
          t={t}
          onClick={() => onPostClick(post)}
          onShare={() => onShare(post.id)}
        />
      ))}
    </div>
  </div>
);

export default ExplorePage;
