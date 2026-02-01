import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { Locale, Translate } from '../i18n';
import type { NocoFollow } from '../nocodb';
import type { Post, ProfileResult } from '../types';
import AvatarBadge from './AvatarBadge';
import { searchProfileResults } from '../utils/profileSearchService';
import { searchPostResults } from '../utils/postSearchService';

type SearchTab = 'profiles' | 'posts';
type SearchPageProps = {
  locale: Locale;
  t: Translate;
  onSelectProfile?: (profile: ProfileResult) => void;
  onToggleFollow?: (profile: ProfileResult) => void;
  getFollowRecord?: (profile: ProfileResult) => NocoFollow | null;
  followPendingIds?: Record<string, boolean>;
  verifiedUserIds?: Set<string>;
  currentUserId?: string;
  currentUsername?: string;
};

type SearchState<T> = {
  items: T[];
  offset: number;
  hasMore: boolean;
  hasFetched: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
};

const INITIAL_LIMIT = 25;
const LOAD_MORE_STEP = 10;
const DEBOUNCE_MS = 300;

const buildInitialState = <T,>(): SearchState<T> => ({
  items: [],
  offset: 0,
  hasMore: false,
  hasFetched: false,
  isLoading: false,
  isLoadingMore: false,
  error: null
});

const getInitials = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'NA';
  }

  const compact = trimmed.replace(/\s+/g, '');
  const chars = Array.from(compact);
  const first = chars[0] ?? 'N';
  const last = chars[chars.length - 1] ?? first;
  return `${first}${last}`.toUpperCase();
};

const truncateText = (value: string, maxLength: number) => {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  return `${trimmed.slice(0, maxLength).trim()}...`;
};

const buildFollowKey = (profile: ProfileResult) => {
  const userId = profile.userId ? profile.userId.trim() : '';
  if (userId) {
    return `id:${userId}`;
  }
  const username = profile.username ? profile.username.trim().toLowerCase() : '';
  if (username) {
    return `user:${username}`;
  }
  return `profile:${profile.id}`;
};

const SearchPage: React.FC<SearchPageProps> = ({
  locale,
  t,
  onSelectProfile,
  onToggleFollow,
  getFollowRecord,
  followPendingIds,
  verifiedUserIds,
  currentUserId,
  currentUsername
}) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab | null>(null);
  const [profileState, setProfileState] = useState<SearchState<ProfileResult>>(() => buildInitialState<ProfileResult>());
  const [postState, setPostState] = useState<SearchState<Post>>(() => buildInitialState<Post>());
  const profileRequestId = useRef(0);
  const postRequestId = useRef(0);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const verifiedSet = verifiedUserIds ?? new Set<string>();

  const rawQuery = query.trim();
  const activeQuery = debouncedQuery.trim();
  const hasInput = rawQuery.length > 0;
  const normalizedCurrentUsername = currentUsername ? currentUsername.trim().toLowerCase() : '';

  const isSelfProfile = (profile: ProfileResult) => {
    const profileUserId = profile.userId ? profile.userId.trim() : '';
    if (profileUserId && currentUserId && profileUserId === currentUserId) {
      return true;
    }
    const profileUsername = profile.username ? profile.username.trim().toLowerCase() : '';
    if (profileUsername && normalizedCurrentUsername && profileUsername === normalizedCurrentUsername) {
      return true;
    }
    return false;
  };

  const isProfileVerified = (profile: ProfileResult) => {
    const userId = profile.userId ? profile.userId.trim() : '';
    return Boolean(userId && verifiedSet.has(userId));
  };

  const isPostVerified = (post: Post) => Boolean(
    post.user.verified
    || post.isPremium
    || (post.authorId && verifiedSet.has(post.authorId))
  );

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    if (!hasInput) {
      setActiveTab(null);
      setProfileState(buildInitialState<ProfileResult>());
      setPostState(buildInitialState<Post>());
      profileRequestId.current += 1;
      postRequestId.current += 1;
      return;
    }

    setActiveTab((prev) => prev ?? 'profiles');
  }, [hasInput]);

  useEffect(() => {
    if (!activeQuery) {
      return;
    }

    setProfileState(buildInitialState<ProfileResult>());
    setPostState(buildInitialState<Post>());
    profileRequestId.current += 1;
    postRequestId.current += 1;
  }, [activeQuery]);

  const runProfileSearch = useCallback(
    async (mode: 'initial' | 'more') => {
      if (!activeQuery) {
        return;
      }

      const limit = mode === 'initial' ? INITIAL_LIMIT : LOAD_MORE_STEP;
      const offset = mode === 'initial' ? 0 : profileState.offset;
      const requestId = ++profileRequestId.current;

      setProfileState((prev) => ({
        ...prev,
        isLoading: mode === 'initial',
        isLoadingMore: mode === 'more',
        error: null
      }));

      try {
        const results = await searchProfileResults(activeQuery, limit, offset);
        if (profileRequestId.current !== requestId) {
          return;
        }

        setProfileState((prev) => ({
          ...prev,
          items: mode === 'initial' ? results : [...prev.items, ...results],
          offset: offset + results.length,
          hasMore: results.length === limit,
          hasFetched: true,
          isLoading: false,
          isLoadingMore: false,
          error: null
        }));
      } catch (error) {
        if (profileRequestId.current !== requestId) {
          return;
        }

        setProfileState((prev) => ({
          ...prev,
          isLoading: false,
          isLoadingMore: false,
          error: t('searchErrorProfiles'),
          hasFetched: true
        }));
      }
    },
    [activeQuery, profileState.offset, t]
  );

  const runPostSearch = useCallback(
    async (mode: 'initial' | 'more') => {
      if (!activeQuery) {
        return;
      }

      const limit = mode === 'initial' ? INITIAL_LIMIT : LOAD_MORE_STEP;
      const offset = mode === 'initial' ? 0 : postState.offset;
      const requestId = ++postRequestId.current;

      setPostState((prev) => ({
        ...prev,
        isLoading: mode === 'initial',
        isLoadingMore: mode === 'more',
        error: null
      }));

      try {
        const results = await searchPostResults(activeQuery, locale, t, limit, offset, currentUserId);
        if (postRequestId.current !== requestId) {
          return;
        }

        setPostState((prev) => ({
          ...prev,
          items: mode === 'initial' ? results : [...prev.items, ...results],
          offset: offset + results.length,
          hasMore: results.length === limit,
          hasFetched: true,
          isLoading: false,
          isLoadingMore: false,
          error: null
        }));
      } catch (error) {
        if (postRequestId.current !== requestId) {
          return;
        }

        setPostState((prev) => ({
          ...prev,
          isLoading: false,
          isLoadingMore: false,
          error: t('searchErrorPosts'),
          hasFetched: true
        }));
      }
    },
    [activeQuery, locale, postState.offset, t]
  );

  useEffect(() => {
    if (!activeQuery || !activeTab) {
      return;
    }

    if (activeTab === 'profiles') {
      if (!profileState.isLoading && !profileState.error && !profileState.hasFetched) {
        runProfileSearch('initial');
      }
      return;
    }

    if (!postState.isLoading && !postState.error && !postState.hasFetched) {
      runPostSearch('initial');
    }
  }, [
    activeQuery,
    activeTab,
    profileState.error,
    profileState.hasFetched,
    profileState.isLoading,
    profileState.items.length,
    postState.error,
    postState.hasFetched,
    postState.isLoading,
    postState.items.length,
    runProfileSearch,
    runPostSearch
  ]);

  useEffect(() => {
    if (!activeQuery || !activeTab) {
      return;
    }

    const hasMore = activeTab === 'profiles' ? profileState.hasMore : postState.hasMore;
    const isBusy =
      activeTab === 'profiles'
        ? profileState.isLoading || profileState.isLoadingMore
        : postState.isLoading || postState.isLoadingMore;

    if (!hasMore || isBusy) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sentinel = loadMoreRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }

        if (activeTab === 'profiles') {
          runProfileSearch('more');
          return;
        }

        runPostSearch('more');
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    activeQuery,
    activeTab,
    profileState.hasMore,
    profileState.isLoading,
    profileState.isLoadingMore,
    postState.hasMore,
    postState.isLoading,
    postState.isLoadingMore,
    runProfileSearch,
    runPostSearch
  ]);

  const renderProfiles = () => {
    if (profileState.isLoading) {
      return (
        <div className="surface-card p-4 text-sm text-muted">
          {t('searchLoadingProfiles')}
        </div>
      );
    }

    if (profileState.error) {
      return (
        <div className="surface-card p-4 text-sm text-red-500">
          {profileState.error}
        </div>
      );
    }

    if (profileState.items.length === 0) {
      return (
        <div className="surface-card p-4 text-sm text-muted">
          {t('searchEmptyProfiles')}
        </div>
      );
    }

    return (
      <div className="divide-y divide-[var(--border-soft)]">
        {profileState.items.map((profile) => {
          const displayName = profile.fullName || profile.username || profile.email || t('userAnonymous');
          const secondary = profile.username
            ? `@${profile.username}`
            : profile.email || `@${t('userAnonymousHandle')}`;
          const isClickable = Boolean(onSelectProfile);
          const followRecord = getFollowRecord ? getFollowRecord(profile) : null;
          const isFollowing = Boolean(followRecord);
          const showFollowAction = Boolean(onToggleFollow) && !isSelfProfile(profile);
          const followPending = Boolean(followPendingIds?.[buildFollowKey(profile)]);
          const handleProfileSelect = () => {
            if (onSelectProfile) {
              onSelectProfile(profile);
            }
          };

          return (
            <div
              key={profile.id}
              onClick={isClickable ? handleProfileSelect : undefined}
              className={`py-4 flex items-center gap-3 transition-all hover:bg-[var(--bg-hover)] ${isClickable ? 'cursor-pointer' : ''}`}
            >
              <AvatarBadge letters={getInitials(displayName)} size="md" />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[var(--text-primary)] text-base leading-snug truncate flex items-center gap-1">
                      {displayName}
                      {isProfileVerified(profile) && (
                        <span className="verified-badge-inline" title="Verified">
                          <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      )}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] truncate">
                      {secondary}
                    </p>
                  </div>
                </div>
                {profile.bio && <p className="text-sm text-[var(--text-primary)] mt-2 line-clamp-2">{profile.bio}</p>}
              </div>
              {showFollowAction && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleFollow?.(profile);
                  }}
                  className={`flex-shrink-0 h-9 min-w-[90px] max-w-[120px] px-4 text-sm font-semibold rounded-full whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring focus-visible:ring-[var(--accent-primary)] ${isFollowing ? 'border border-[var(--border-color)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-hover)]' : 'bg-[var(--text-primary)] text-[var(--accent-contrast)] hover:bg-[#272c30]'} ${followPending ? 'opacity-60 cursor-not-allowed' : ''}`}
                  disabled={followPending}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          );
        })}
        {profileState.isLoadingMore && (
          <div className="p-4 flex justify-center text-[var(--text-secondary)]">Loading...</div>
        )}
        {profileState.hasMore && <div ref={loadMoreRef} className="h-8" aria-hidden="true" />}
      </div>
    );
  };

  const renderPosts = () => {
    if (postState.isLoading) {
      return (
        <div className="surface-card p-4 text-sm text-muted">
          {t('searchLoadingPosts')}
        </div>
      );
    }

    if (postState.error) {
      return (
        <div className="surface-card p-4 text-sm text-red-500">
          {postState.error}
        </div>
      );
    }

    if (postState.items.length === 0) {
      return (
        <div className="surface-card p-4 text-sm text-muted">
          {t('searchEmptyPosts')}
        </div>
      );
    }

    return (
      <div className="divide-y divide-[var(--border-soft)]">
        {postState.items.map((post) => (
          <article key={post.id} className="py-4 transition-all cursor-pointer hover:bg-[var(--bg-hover)]">
            <div className="flex gap-3">
              <div className="shrink-0">
                <AvatarBadge letters={getInitials(post.user.name || 'U')} size="md" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="post-meta text-sm">
                  <span className="font-semibold text-[var(--text-primary)] truncate">{post.user.name}</span>
                  {isPostVerified(post) && (
                    <span className="verified-badge-inline" title="Verified">
                      <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  )}
                  <span className="truncate">@{post.user.handle?.replace('@', '')}</span>
                  <span className="text-[var(--text-tertiary)]">-</span>
                  <span>{post.timestamp}</span>
                </div>
                <div className="mt-2 text-[var(--text-primary)] whitespace-pre-wrap break-words">
                  <div className="font-semibold text-base mb-1">{post.title}</div>
                  {truncateText(post.content || '', 280)}
                </div>
                {post.tag && (
                  <span className="tag-chip-subtle mt-2 inline-flex">#{post.tag}</span>
                )}
              </div>
            </div>
          </article>
        ))}
        {postState.isLoadingMore && (
          <div className="p-4 flex justify-center text-[var(--text-secondary)]">Loading...</div>
        )}
        {postState.hasMore && <div ref={loadMoreRef} className="h-8" aria-hidden="true" />}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="search-hero">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
          <input
            id="search-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchPlaceholder')}
            className="search-input"
            autoFocus
          />
          {hasInput && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDebouncedQuery('');
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full bg-[var(--text-secondary)] text-[var(--bg-base)] hover:opacity-80"
            >
              <span className="sr-only">{t('searchClear')}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          )}
        </div>

        {hasInput && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('profiles')}
              className={`search-pill ${activeTab === 'profiles' ? 'active' : ''}`}
            >
              {t('searchTabProfiles')}
            </button>
            <button
              onClick={() => setActiveTab('posts')}
              className={`search-pill ${activeTab === 'posts' ? 'active' : ''}`}
            >
              {t('searchTabPosts')}
            </button>
          </div>
        )}
      </div>

      <section>
        {!hasInput && (
          <div className="surface-card p-8 text-center text-[var(--text-secondary)]">
            <Search size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-display text-lg text-[var(--text-primary)]">{t('searchStartTyping')}</p>
            <p className="text-sm text-[var(--text-tertiary)] mt-2">{t('searchTabProfiles')} - {t('searchTabPosts')}</p>
          </div>
        )}
        {hasInput && (
          <div className="mt-6">
            {activeTab === 'profiles' ? (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  {/* Optional: Header for the list, can be removed if tabs are enough context, but keeping for consistency */}
                  {/* <h3 className="font-display text-lg text-[var(--text-primary)]">{t('searchTabProfiles')}</h3> */}
                </div>
                {renderProfiles()}
              </div>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  {/* <h3 className="font-display text-lg text-[var(--text-primary)]">{t('searchTabPosts')}</h3> */}
                </div>
                {renderPosts()}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default SearchPage;


