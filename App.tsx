import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { Post, CreatePostPayload, Notification, Comment, CommentReply, SocialLinks, ProfileResult, RepostHighlight } from './types';
import ProgressBar from './components/ProgressBar';
import FeedPage from './components/FeedPage';
import ExplorePage from './components/ExplorePage';
import NotificationsPage from './components/NotificationsPage';
import ProfilePage from './components/ProfilePage';
import CreatePostPage from './components/CreatePostPage';
import {
  Bell,
  Bot,
  Briefcase,
  Camera,
  Code2,
  Compass,
  Film,
  Flame,
  Gamepad2,
  GraduationCap,
  Home,
  Instagram,
  Laptop,
  Leaf,
  ListFilter,
  LogOut,
  MessageCircle,
  Music2,
  Newspaper,
  Palette,
  PartyPopper,
  PenTool,
  Plane,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Settings,
  Share2,
  Star,
  Trophy,
  Wallet,
  MoreHorizontal,
  User,
  type LucideIcon
} from 'lucide-react';
import {
  isPostsConfigured,
  isLikesConfigured,
  isCommentsConfigured,
  isSocialConfigured,
  isFollowsConfigured,
  isRepostsConfigured,
  registerUser,
  verifyAccount,
  updateAccount,
  createPost,
  uploadPostMedia,
  getPost,
  deletePost,
  listLikes,
  listLikeSummaries,
  createLike,
  deleteLike,
  listFollows,
  createFollow,
  deleteFollow,
  createComment,
  deleteRepostHighlights,
  getSocialLinks,
  upsertSocialLinks,
  getPrivacy,
  checkFollowRelation,
  createCommentLike,
  deleteCommentLike,
  listCommentReplies,
  listCommentCounts,
  listPostMedia,
  listRepostCounts,
  createCommentReply,
  listVerifiedUsers,
  type NocoLike,
  type NocoFollow,
  type NocoUser,
  type NocoVerifiedUser,
  type NocoSocialLink
} from './nocodb';
import {
  loadRepostHighlightsForUser,
  loadRepostHistoryForUser,
  requestRepost
} from './features/repostFeature';
import RulesPage from './components/RulesPage';
import SearchPage from './components/SearchPage';
import ChatPage from './components/ChatPage';
import PostDetailPage from './components/PostDetailPage';
import SettingsPage from './components/SettingsPage';
import ProfileSettingsPage from './components/ProfileSettingsPage';
import SubscriptionPage from './components/SubscriptionPage';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import CompleteProfilePage from './components/auth/CompleteProfilePage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';

import AvatarBadge from './components/AvatarBadge';
import { getSiteRules } from './siteRulesText';
import { translate, getLocaleDirection, type Locale, type Translate, type TranslationKey } from './i18n';
import type { ThemeMode } from './settingsData';
import { buildStoredPostContent } from './utils/postContent';
import {
  getAvatarLetters,
  mapCommentRecord,
  mapPostRecord,
  type LikeState
} from './utils/recordMappers';
import { getPremiumSubscriptionInfo } from './utils/subscription';
import { formatTimestamp, parseTimestamp } from './utils/date';
import { rankExplorePosts, getExploreHighlightIds } from './utils/exploreRanking';
import { applyRepostRanking, rankRepostHighlights, getDayKey } from './utils/repostAlgorithm';
import {
  readStoredLocale,
  readStoredTheme,
  readStoredUser,
  writeStoredLocale,
  writeStoredTheme,
  writeStoredUser
} from './utils/storage';
import {
  sanitizeCommentText,
  sanitizeEmail,
  sanitizePassword,
  sanitizePostPayload,
  sanitizeSocialUrl,
  sanitizeUsername
} from './utils/security';
import { loadFeedBatch } from './loaders/feedLoader';
import { loadProfileBatch } from './loaders/profileLoader';
import { loadCommentsForPost as fetchCommentsForPost } from './loaders/commentsLoader';
import { loadNotifications } from './loaders/notificationsLoader';

// --- Types for Views ---
type View =
  | 'feed'
  | 'explore'
  | 'search'
  | 'chats'
  | 'notifications'
  | 'login'
  | 'register'

  | 'rules'
  | 'create-post'
  | 'profile'
  | 'settings'
  | 'profile-settings'
  | 'post-details'
  | 'subscription'
  | 'complete-profile'
  | 'forgot-password';

type CategoryDefinition = {
  slug: string;
  icon: LucideIcon;
  labelKey: TranslationKey;
};

type FollowIdKey = 'follower_id' | 'following_id';
type FollowUsernameKey = 'follower_username' | 'following_username';

const POST_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  { slug: 'oyunlar', icon: Gamepad2, labelKey: 'categoryGames' },
  { slug: 'populer-oyunlar', icon: Flame, labelKey: 'categoryPopularGames' },
  { slug: 'tartisma', icon: MessageCircle, labelKey: 'categoryDiscussion' },
  { slug: 'haberler', icon: Newspaper, labelKey: 'categoryNews' },
  { slug: 'populer', icon: Star, labelKey: 'categoryPopular' },
  { slug: 'muzik-sarkilar', icon: Music2, labelKey: 'categoryMusic' },
  { slug: 'teknoloji', icon: Laptop, labelKey: 'categoryTechnology' },
  { slug: 'yazilim-kodlama', icon: Code2, labelKey: 'categorySoftwareCoding' },
  { slug: 'yapay-zeka', icon: Bot, labelKey: 'categoryArtificialIntelligence' },
  { slug: 'is-kariyer', icon: Briefcase, labelKey: 'categoryBusinessCareer' },
  { slug: 'egitim', icon: GraduationCap, labelKey: 'categoryEducation' },
  { slug: 'spor', icon: Trophy, labelKey: 'categorySports' },
  { slug: 'film-dizi', icon: Film, labelKey: 'categoryFilmTv' },
  { slug: 'sosyal-medya', icon: Share2, labelKey: 'categorySocialMedia' },
  { slug: 'girisimcilik', icon: Rocket, labelKey: 'categoryEntrepreneurship' },
  { slug: 'finans-kripto', icon: Wallet, labelKey: 'categoryFinanceCrypto' },
  { slug: 'sanat', icon: Palette, labelKey: 'categoryArt' },
  { slug: 'fotograf', icon: Camera, labelKey: 'categoryPhotography' },
  { slug: 'seyahat', icon: Plane, labelKey: 'categoryTravel' },
  { slug: 'yasam', icon: Leaf, labelKey: 'categoryLifestyle' },
  { slug: 'eglence', icon: PartyPopper, labelKey: 'categoryEntertainment' }
];

const FILTER_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  { slug: 'all', icon: ListFilter, labelKey: 'categoryAll' },
  ...POST_CATEGORY_DEFINITIONS
];

const EXPLORE_PAGE_SIZE = 20;
const RELATIVE_TIME_REFRESH_INTERVAL = 60 * 1000;
const PREMIUM_VISIBILITY_WEIGHT = 4;
const POST_LIMIT_STANDARD = 250;
const POST_LIMIT_PREMIUM = 1000;

const normalizeLowerValue = (value: unknown) => String(value || '').trim().toLowerCase();

const parseBooleanValue = (value: unknown) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value > 0;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  return false;
};

const parseTimestampValue = (value: unknown) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.getTime();
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
};

const isUserPremiumActive = (user: NocoUser | null) => {
  if (!user) return false;
  const plan = normalizeLowerValue(
    user.subscription_plan
    ?? user.subscriptionPlan
    ?? user.plan
  );
  if (plan && plan !== 'premium') {
    return false;
  }
  const hasPremiumFlag = parseBooleanValue(
    user.is_premium
    ?? user.isPremium
    ?? user.premium_active
    ?? user.premiumActive
    ?? user.premium
  );
  if (!plan && !hasPremiumFlag) {
    return false;
  }
  const status = normalizeLowerValue(
    user.subscription_status
    ?? user.subscriptionStatus
    ?? user.status
  );
  if (status && status !== 'active') {
    return false;
  }
  const expiresAt = parseTimestampValue(
    user.subscription_expires
    ?? user.subscriptionExpires
    ?? user.subscription_end_date
    ?? user.subscriptionEndDate
    ?? user.premium_end_date
    ?? user.premiumEndDate
    ?? user.premium_end
    ?? user.premiumEnd
  );
  if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
    if (expiresAt <= Date.now()) {
      return false;
    }
  }
  return true;
};
const EMPTY_SOCIAL_LINKS: SocialLinks = {
  instagramUrl: '',
  telegramUrl: '',
  whatsappUrl: '',
  tiktokUrl: ''
};

const getPostCreatedAtMs = (post: Post) => {
  const candidates = [post.createdAt, post.timestamp];
  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }
    const parsed = parseTimestamp(candidate);
    if (parsed) {
      return parsed.getTime();
    }
  }
  return 0;
};

const mergeWithPremiumPriority = <T,>(premiumPosts: T[], standardPosts: T[], premiumWeight: number) => {
  const result: T[] = [];
  const weight = Math.max(1, Math.floor(premiumWeight));
  let premiumStreak = 0;

  while (premiumPosts.length > 0 || standardPosts.length > 0) {
    const canUsePremium = premiumPosts.length > 0;
    const canUseStandard = standardPosts.length > 0;

    if (canUsePremium && (premiumStreak < weight || !canUseStandard)) {
      result.push(premiumPosts.shift() as T);
      premiumStreak += 1;
      continue;
    }

    if (canUseStandard) {
      result.push(standardPosts.shift() as T);
      premiumStreak = 0;
      continue;
    }

    break;
  }

  return result;
};

const applyPremiumFeedBoost = (
  posts: Post[],
  resolveIsPremium?: (post: Post) => boolean,
  options: { premiumWeight?: number } = {}
) => {
  if (!Array.isArray(posts)) {
    return [];
  }
  const premiumWeight = options.premiumWeight ?? PREMIUM_VISIBILITY_WEIGHT;
  const withIndex = posts.map((post, index) => ({ post, index }));
  withIndex.sort((a, b) => {
    const aTime = getPostCreatedAtMs(a.post);
    const bTime = getPostCreatedAtMs(b.post);
    if (bTime !== aTime) {
      return bTime - aTime;
    }
    return a.index - b.index;
  });

  const premiumPosts: Post[] = [];
  const standardPosts: Post[] = [];
  withIndex.forEach(({ post }) => {
    const isPremium = resolveIsPremium ? resolveIsPremium(post) : Boolean(post.isPremium);
    if (isPremium) {
      premiumPosts.push(post);
    } else {
      standardPosts.push(post);
    }
  });

  return mergeWithPremiumPriority(premiumPosts, standardPosts, premiumWeight);
};

// Helper for Nav Items
const NavItem = ({ active, onClick, icon: Icon, label, badge, customIcon }: any) => (
  <button
    onClick={onClick}
    className={`dock-item ${active ? 'dock-item-active' : ''} ${label ? 'w-full' : ''}`}
  >
    <div className="relative">
      {customIcon ? customIcon : <Icon size={22} strokeWidth={active ? 2.6 : 1.8} className="text-[var(--text-primary)]" />}
      {badge && <span className="dock-badge absolute -top-1 -right-1"></span>}
    </div>
    {label && <span className="dock-label hidden xl:block text-[var(--text-primary)]">{label}</span>}
  </button>
);

// --- Route Mappings ---
const VIEW_TO_PATH: Record<View, string> = {
  'feed': '/',
  'explore': '/explore',
  'search': '/search',
  'chats': '/chats',
  'notifications': '/notifications',
  'login': '/login',
  'register': '/register',

  'rules': '/rules',
  'create-post': '/create-post',
  'profile': '/profile',
  'settings': '/settings',
  'profile-settings': '/profile/settings',
  'post-details': '/post',
  'subscription': '/subscription',
  'complete-profile': '/complete-profile',
  'forgot-password': '/forgot-password'
};

const PATH_TO_VIEW: Record<string, View> = Object.fromEntries(
  Object.entries(VIEW_TO_PATH).map(([view, path]) => [path, view as View])
) as Record<string, View>;

const getViewFromPath = (pathname: string): View => {
  // Exact match
  if (PATH_TO_VIEW[pathname]) {
    return PATH_TO_VIEW[pathname];
  }
  // Profile settings (check before /profile/ to avoid conflict)
  if (pathname === '/profile/settings') {
    return 'profile-settings';
  }
  // Profile with ID: /profile/:userId
  if (pathname.startsWith('/profile/')) {
    return 'profile';
  }
  // Post detail: /post/:postId
  if (pathname.startsWith('/post/')) {
    return 'post-details';
  }
  // Rules detail: /rules/:slug
  if (pathname.startsWith('/rules')) {
    return 'rules';
  }
  // Subscription page
  if (pathname === '/subscription') {
    return 'subscription';
  }
  // Complete profile
  if (pathname === '/complete-profile') {
    return 'complete-profile';
  }
  // Forgot password
  if (pathname === '/forgot-password') {
    return 'forgot-password';
  }
  // Default to feed
  return 'feed';
};

// --- Main App Component ---

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentView = getViewFromPath(location.pathname);

  // Navigation helper that updates URL
  const setCurrentView = useCallback((view: View) => {
    navigate(VIEW_TO_PATH[view] || '/');
  }, [navigate]);

  const [locale, setLocale] = useState<Locale>(() => readStoredLocale());
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());
  const [selectedCategorySlug, setSelectedCategorySlug] = useState(() => FILTER_CATEGORY_DEFINITIONS[0]?.slug || '');
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [authReturnView, setAuthReturnView] = useState<'login' | 'register'>('login');

  const [posts, setPosts] = useState<Post[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(readStoredUser()));
  const [authUser, setAuthUser] = useState<NocoUser | null>(() => readStoredUser());
  const t = useCallback<Translate>((key, vars) => translate(locale, key, vars), [locale]);
  const postCategories = useMemo(
    () =>
      POST_CATEGORY_DEFINITIONS.map((category) => ({
        slug: category.slug,
        icon: category.icon,
        label: t(category.labelKey)
      })),
    [t]
  );
  const filterCategories = useMemo(
    () =>
      FILTER_CATEGORY_DEFINITIONS.map((category) => ({
        slug: category.slug,
        icon: category.icon,
        label: t(category.labelKey)
      })),
    [t]
  );
  const rulesContent = useMemo(() => getSiteRules(locale), [locale]);
  const avatarLetters = getAvatarLetters(authUser);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [feedOffset, setFeedOffset] = useState(0);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [feedLoaded, setFeedLoaded] = useState(false);
  const [feedAutoLoadEnabled, setFeedAutoLoadEnabled] = useState(false);
  const [likesByPostId, setLikesByPostId] = useState<Record<string, LikeState>>({});
  const [profileLikeRecords, setProfileLikeRecords] = useState<NocoLike[]>([]);
  const [profileLikesLoadedUserId, setProfileLikesLoadedUserId] = useState('');
  const [isLoadingProfileLikes, setIsLoadingProfileLikes] = useState(false);
  const [likesError, setLikesError] = useState<string | null>(null);
  const [likePendingIds, setLikePendingIds] = useState<Record<string, boolean>>({});
  const [followRecords, setFollowRecords] = useState<NocoFollow[]>([]);
  const [followsLoaded, setFollowsLoaded] = useState(false);
  const [followsError, setFollowsError] = useState<string | null>(null);
  const [isLoadingFollows, setIsLoadingFollows] = useState(false);
  const [followPendingIds, setFollowPendingIds] = useState<Record<string, boolean>>({});
  const [commentsByPostId, setCommentsByPostId] = useState<Record<string, Comment[]>>({});
  const [commentCountsByPostId, setCommentCountsByPostId] = useState<Record<string, number>>({});
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [commentPendingIds, setCommentPendingIds] = useState<Record<string, boolean>>({});
  // Comment likes state: { commentId: { count, liked, likeId } }
  const [commentLikesState, setCommentLikesState] = useState<Record<string, { count: number; liked: boolean; likeId?: string }>>({});
  const [commentLikePendingIds, setCommentLikePendingIds] = useState<Record<string, boolean>>({});
  // Comment replies state: { parentCommentId: CommentReply[] }
  const [commentRepliesState, setCommentRepliesState] = useState<Record<string, CommentReply[]>>({});
  const [commentReplyPendingIds, setCommentReplyPendingIds] = useState<Record<string, boolean>>({});
  const [repostHighlights, setRepostHighlights] = useState<RepostHighlight[]>([]);
  const [repostHistory, setRepostHistory] = useState<RepostHighlight[]>([]);
  const [repostCountsByPostId, setRepostCountsByPostId] = useState<Record<string, number>>({});
  const [repostError, setRepostError] = useState<string | null>(null);
  const [isLoadingReposts, setIsLoadingReposts] = useState(false);
  const [repostsLoaded, setRepostsLoaded] = useState(false);
  const [repostPendingIds, setRepostPendingIds] = useState<Record<string, boolean>>({});
  const [deletePendingIds, setDeletePendingIds] = useState<Record<string, boolean>>({});
  const [isPosting, setIsPosting] = useState(false);
  const [profileTab, setProfileTab] = useState<'posts' | 'likes'>('posts');
  const [selectedProfile, setSelectedProfile] = useState<ProfileResult | null>(null);
  const [profileLoadedPosts, setProfileLoadedPosts] = useState<Post[]>([]);
  const [profileOffset, setProfileOffset] = useState(0);
  const [profileHasMore, setProfileHasMore] = useState(true);
  const [isLoadingProfilePosts, setIsLoadingProfilePosts] = useState(false);
  const [profileLoadedUserId, setProfileLoadedUserId] = useState('');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [chatTargetProfile, setChatTargetProfile] = useState<ProfileResult | null>(null);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const [activeProfileRepostHistory, setActiveProfileRepostHistory] = useState<RepostHighlight[]>([]);
  const [isLoadingActiveProfileReposts, setIsLoadingActiveProfileReposts] = useState(false);
  const [verifiedUserIds, setVerifiedUserIds] = useState<Set<string>>(new Set());
  const [verifiedUsersById, setVerifiedUsersById] = useState<Record<string, NocoVerifiedUser>>({});
  const [verifiedUsersLoaded, setVerifiedUsersLoaded] = useState(false);
  const verifiedUserIdsRef = useRef(new Set<string>());
  const loadedCommentsRef = useRef(new Set<string>());
  const authRefreshRef = useRef(false);
  const paymentRefreshRef = useRef(false);

  useEffect(() => {
    verifiedUserIdsRef.current = verifiedUserIds;
  }, [verifiedUserIds]);

  const [incompleteProfileData, setIncompleteProfileData] = useState<{
    email: string;
    authProvider: 'password' | 'google' | 'github';
    password?: string;
    defaultFullName?: string;
  } | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(() => ({ ...EMPTY_SOCIAL_LINKS }));
  const [isLoadingSocialLinks, setIsLoadingSocialLinks] = useState(false);
  const [socialLinksLoaded, setSocialLinksLoaded] = useState(false);
  const [selectedProfileLinks, setSelectedProfileLinks] = useState<SocialLinks>(() => ({ ...EMPTY_SOCIAL_LINKS }));
  const [isLoadingSelectedProfileLinks, setIsLoadingSelectedProfileLinks] = useState(false);
  const [selectedProfileIsPrivate, setSelectedProfileIsPrivate] = useState(false);
  const [viewerIsFollowing, setViewerIsFollowing] = useState(false);
  const [isLoadingPrivacy, setIsLoadingPrivacy] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [exploreVisibleCount, setExploreVisibleCount] = useState(EXPLORE_PAGE_SIZE);
  const [relativeNow, setRelativeNow] = useState(() => Date.now());
  const postingRef = useRef(false);
  const categoryMenuRef = useRef<HTMLDivElement | null>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ bottom: number; left: number } | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const exploreSentinelRef = useRef<HTMLDivElement | null>(null);
  const feedSentinelRef = useRef<HTMLDivElement | null>(null);
  const currentUserId = String(authUser?.or || authUser?.Id || '');
  const currentUsername = authUser?.username || authUser?.full_name || t('userAnonymous');
  const normalizedUsername = authUser?.username ? authUser.username.trim().toLowerCase() : '';
  const normalizedFullName = authUser?.full_name ? authUser.full_name.trim().toLowerCase() : '';
  const normalizedCurrentDisplayName = currentUsername.trim().toLowerCase();
  const premiumSubscriptionInfo = useMemo(
    () => getPremiumSubscriptionInfo(authUser),
    [authUser]
  );
  const isCurrentUserPremium = useMemo(() => {
    if (isUserPremiumActive(authUser)) {
      return true;
    }
    if (!currentUserId) {
      return false;
    }
    const verifiedRecord = verifiedUsersById[currentUserId];
    if (!verifiedRecord) {
      return false;
    }
    const plan = normalizeLowerValue(verifiedRecord.plan ?? '');
    return plan === 'premium';
  }, [authUser, currentUserId, verifiedUsersById]);
  const getPostIsPremium = useCallback((post: Post) => {
    if (post.isPremium) {
      return true;
    }
    const authorId = post.authorId ? post.authorId.trim() : '';
    if (!authorId) {
      return false;
    }
    const verifiedRecord = verifiedUsersById[authorId];
    if (!verifiedRecord) {
      return false;
    }
    const plan = normalizeLowerValue(verifiedRecord.plan ?? '');
    if (plan && plan !== 'premium') {
      return false;
    }
    const status = normalizeLowerValue(verifiedRecord.subscription_status ?? '');
    if (status && status !== 'active') {
      return false;
    }
    const expiresAt = parseTimestampValue(verifiedRecord.subscription_end_at);
    if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
      if (expiresAt <= Date.now()) {
        return false;
      }
    }
    return true;
  }, [verifiedUsersById]);
  const postContentLimit = isCurrentUserPremium ? POST_LIMIT_PREMIUM : POST_LIMIT_STANDARD;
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
  const isOwnProfile = (() => {
    if (!selectedProfile) {
      return true;
    }
    const selectedUserId = selectedProfile.userId ? selectedProfile.userId.trim() : '';
    if (selectedUserId && currentUserId && selectedUserId === currentUserId) {
      return true;
    }
    const selectedUsername = selectedProfile.username ? selectedProfile.username.trim().toLowerCase() : '';
    if (selectedUsername && normalizedUsername && selectedUsername === normalizedUsername) {
      return true;
    }
    const selectedFullName = selectedProfile.fullName ? selectedProfile.fullName.trim().toLowerCase() : '';
    if (selectedFullName && normalizedFullName && selectedFullName === normalizedFullName) {
      return true;
    }
    return false;
  })();
  const activeProfile = useMemo(() => {
    if (selectedProfile) {
      const fullName = selectedProfile.fullName?.trim() || '';
      const username = selectedProfile.username?.trim() || '';
      const email = selectedProfile.email?.trim() || '';
      const userId = selectedProfile.userId?.trim() || '';
      const displayName = fullName || username || email || t('userAnonymous');
      return {
        fullName,
        username,
        email,
        userId,
        displayName
      };
    }

    const fullName = authUser?.full_name?.trim() || '';
    const username = authUser?.username?.trim() || '';
    const email = authUser?.email?.trim() || '';
    const userId = currentUserId.trim();
    const displayName = fullName || username || email || t('userAnonymous');
    return {
      fullName,
      username,
      email,
      userId,
      displayName
    };
  }, [authUser, currentUserId, selectedProfile, t]);
  const normalizedActiveUsername = activeProfile.username.trim().toLowerCase();
  const normalizedActiveFullName = activeProfile.fullName.trim().toLowerCase();
  const normalizeFollowValue = (value: unknown) => String(value || '').trim();
  const normalizeFollowName = (value: unknown) => normalizeFollowValue(value).toLowerCase();
  const matchesFollowUser = (
    record: NocoFollow,
    idKey: FollowIdKey,
    usernameKey: FollowUsernameKey,
    userId: string,
    normalizedName: string
  ) => {
    const recordId = normalizeFollowValue(record[idKey]);
    if (userId && recordId && recordId === userId) {
      return true;
    }
    const recordName = normalizeFollowName(record[usernameKey]);
    if (normalizedName && recordName && recordName === normalizedName) {
      return true;
    }
    return false;
  };
  const buildProfileFollowName = (profile: ProfileResult | null) => {
    if (!profile) {
      return '';
    }
    const raw = profile.username || profile.fullName || profile.email || t('userAnonymous');
    return normalizeFollowValue(raw);
  };
  const findFollowRecord = useCallback(
    (followerId: string, followerName: string, followingId: string, followingName: string) => {
      const normalizedFollowerName = normalizeFollowName(followerName);
      const normalizedFollowingName = normalizeFollowName(followingName);
      if ((!followerId && !normalizedFollowerName) || (!followingId && !normalizedFollowingName)) {
        return null;
      }
      return followRecords.find((record) =>
        matchesFollowUser(record, 'follower_id', 'follower_username', followerId, normalizedFollowerName)
        && matchesFollowUser(record, 'following_id', 'following_username', followingId, normalizedFollowingName)
      ) || null;
    },
    [followRecords]
  );
  const getFollowKey = useCallback((profile: ProfileResult) => {
    const userId = profile.userId ? profile.userId.trim() : '';
    if (userId) {
      return `id:${userId}`;
    }
    const username = profile.username ? profile.username.trim().toLowerCase() : '';
    if (username) {
      return `user:${username}`;
    }
    return `profile:${profile.id}`;
  }, []);
  const profileAvatarLetters = isOwnProfile
    ? avatarLetters
    : getInitials(activeProfile.displayName || activeProfile.username || activeProfile.email || t('userAnonymous'));
  const profileHeading = isOwnProfile ? t('profileTitle') : activeProfile.displayName;
  const profileHandle = activeProfile.username ? `@${activeProfile.username}` : t('profileHandleFallback');
  const isActiveProfileVerified = useMemo(() => {
    const userId = activeProfile.userId;
    if (!userId) {
      return false;
    }
    if (verifiedUserIds.has(userId)) {
      return true;
    }
    if (isOwnProfile && isCurrentUserPremium) {
      return true;
    }
    return profileLoadedPosts.some((post) => post.authorId === userId && post.isPremium);
  }, [activeProfile.userId, isCurrentUserPremium, isOwnProfile, profileLoadedPosts, verifiedUserIds]);
  const isPostOwned = (post: Post) => {
    if (post.authorId && currentUserId && post.authorId === currentUserId) {
      return true;
    }

    const authorUsername = post.authorUsername?.toLowerCase() ?? '';
    if (normalizedUsername && authorUsername === normalizedUsername) {
      return true;
    }

    const postHandle = post.user.handle?.toLowerCase() ?? '';
    if (normalizedUsername && postHandle === `@${normalizedUsername}`) {
      return true;
    }

    const postName = post.user.name?.toLowerCase() ?? '';
    if (normalizedFullName && postName === normalizedFullName) {
      return true;
    }

    return false;
  };
  const profileSharedPosts = useMemo(() => {
    const profileUserId = activeProfile.userId;
    const authorPosts = profileLoadedPosts.filter((post) => {
      if (post.authorId && profileUserId && post.authorId === profileUserId) {
        return true;
      }

      const authorUsername = post.authorUsername?.toLowerCase() ?? '';
      if (normalizedActiveUsername && authorUsername === normalizedActiveUsername) {
        return true;
      }

      const postHandle = post.user.handle?.toLowerCase() ?? '';
      if (normalizedActiveUsername && postHandle === `@${normalizedActiveUsername}`) {
        return true;
      }

      const postName = post.user.name?.toLowerCase() ?? '';
      if (normalizedActiveFullName && postName === normalizedActiveFullName) {
        return true;
      }

      return false;
    });

    const repostedPostIds = new Set(activeProfileRepostHistory.map(r => r.postId));
    const repostedPosts = posts.filter(post => repostedPostIds.has(post.id));

    const combined = [...authorPosts];
    repostedPosts.forEach(post => {
      if (!combined.find(p => p.id === post.id)) {
        combined.push(post);
      }
    });

    const repostTimeMap = new Map<string, number>();
    activeProfileRepostHistory.forEach(r => {
      const ts = r.createdAt || r.highlightDay;
      if (ts) {
        repostTimeMap.set(r.postId, new Date(ts).getTime());
      }
    });

    return combined.sort((a, b) => {
      let timeA = new Date(a.createdAt || 0).getTime();
      if (repostTimeMap.has(a.id)) {
        const rTime = repostTimeMap.get(a.id) || 0;
        timeA = Math.max(timeA, rTime);
      }

      let timeB = new Date(b.createdAt || 0).getTime();
      if (repostTimeMap.has(b.id)) {
        const rTime = repostTimeMap.get(b.id) || 0;
        timeB = Math.max(timeB, rTime);
      }

      return timeB - timeA;
    });
  }, [activeProfile.userId, normalizedActiveUsername, normalizedActiveFullName, profileLoadedPosts, activeProfileRepostHistory]);
  const profileLikedPostIds = useMemo(() => {
    const ids = new Set<string>();
    const profileUserId = activeProfile.userId;

    (Array.isArray(profileLikeRecords) ? profileLikeRecords : []).forEach((like) => {
      const likeUserId = like.user_id ? String(like.user_id).trim() : '';
      const likeUsername = like.username ? like.username.trim().toLowerCase() : '';
      const matchesUser =
        (profileUserId && likeUserId && likeUserId === profileUserId)
        || (normalizedActiveUsername && likeUsername === normalizedActiveUsername);
      if (!matchesUser) {
        return;
      }

      const postId = like.post_id ? String(like.post_id).trim() : '';
      if (postId) {
        ids.add(postId);
      }
    });

    return ids;
  }, [activeProfile.userId, profileLikeRecords, normalizedActiveUsername]);
  const profileLikedPosts = useMemo(
    () => posts.filter((post) => profileLikedPostIds.has(post.id)),
    [posts, profileLikedPostIds]
  );
  const profileDisplayedPosts = profileTab === 'posts' ? profileSharedPosts : profileLikedPosts;
  const activeProfileFollowName = normalizeFollowValue(
    activeProfile.username || activeProfile.fullName || activeProfile.email || t('userAnonymous')
  );
  const profileFollowingCount = useMemo(() => {
    if (!activeProfile.userId && !activeProfileFollowName) {
      return 0;
    }
    const normalizedName = normalizeFollowName(activeProfileFollowName);
    return followRecords.filter((record) =>
      matchesFollowUser(record, 'follower_id', 'follower_username', activeProfile.userId, normalizedName)
    ).length;
  }, [activeProfile.userId, activeProfileFollowName, followRecords]);
  const profileFollowersCount = useMemo(() => {
    if (!activeProfile.userId && !activeProfileFollowName) {
      return 0;
    }
    const normalizedName = normalizeFollowName(activeProfileFollowName);
    return followRecords.filter((record) =>
      matchesFollowUser(record, 'following_id', 'following_username', activeProfile.userId, normalizedName)
    ).length;
  }, [activeProfile.userId, activeProfileFollowName, followRecords]);
  const getFollowRecordForProfile = useCallback(
    (profile: ProfileResult) => {
      const profileUserId = profile.userId ? profile.userId.trim() : '';
      const profileName = buildProfileFollowName(profile);
      return findFollowRecord(currentUserId, normalizedCurrentDisplayName, profileUserId, profileName);
    },
    [buildProfileFollowName, currentUserId, findFollowRecord, normalizedCurrentDisplayName]
  );
  const selectedProfileFollowRecord = selectedProfile ? getFollowRecordForProfile(selectedProfile) : null;
  const selectedProfileFollowKey = selectedProfile ? getFollowKey(selectedProfile) : '';
  const selectedProfileFollowPending = selectedProfile
    ? Boolean(followPendingIds[selectedProfileFollowKey])
    : false;
  const todayKey = useMemo(() => getDayKey(relativeNow), [relativeNow]);
  const repostedEverPostIds = useMemo(() => {
    const ids = new Set<string>();
    repostHistory.forEach((record) => {
      if (record.postId) {
        ids.add(record.postId);
      }
    });
    return ids;
  }, [repostHistory]);
  const postsById = useMemo(() => {
    const map = new Map<string, Post>();
    posts.forEach((post) => {
      map.set(post.id, post);
    });
    profileLoadedPosts.forEach((post) => {
      if (!map.has(post.id)) {
        map.set(post.id, post);
      }
    });
    return map;
  }, [posts, profileLoadedPosts]);
  const isRefreshing = isLoadingPosts || isLoadingComments || isLoadingFollows || isLoadingReposts || isLoadingNotifications;
  const activeCategory = filterCategories.find((category) => category.slug === selectedCategorySlug);
  const [feedSearchQuery, setFeedSearchQuery] = useState(''); // New state for hashtag filtering

  const defaultPostCategorySlug = useMemo(() => {
    const match = postCategories.find((category) => category.slug === selectedCategorySlug);
    return match?.slug || postCategories[0]?.slug || '';
  }, [postCategories, selectedCategorySlug]);

  const followingIds = useMemo(() => {
    const ids = new Set<string>();
    if (!currentUserId) {
      return ids;
    }
    followRecords.forEach((record) => {
      const followerId = record.follower_id ? String(record.follower_id).trim() : '';
      const followingId = record.following_id ? String(record.following_id).trim() : '';
      if (followerId === currentUserId && followingId) {
        ids.add(followingId);
      }
    });
    return ids;
  }, [followRecords, currentUserId]);

  const filteredPosts = useMemo(() => {
    let result = posts;

    // 0. Text Filter (Hashtags etc.)
    if (feedSearchQuery) {
      const lowerQuery = feedSearchQuery.toLowerCase();
      result = result.filter(post => post.content && post.content.toLowerCase().includes(lowerQuery));
    }

    // 1. Category Filter
    if (selectedCategorySlug && selectedCategorySlug !== 'all') {
      result = result.filter((post) => post.categorySlug === selectedCategorySlug);
    }

    return result;
  }, [posts, selectedCategorySlug, feedSearchQuery, currentUserId, followingIds]);
  const boostedFeedPosts = useMemo(
    () => applyPremiumFeedBoost(filteredPosts, getPostIsPremium, { premiumWeight: PREMIUM_VISIBILITY_WEIGHT }),
    [filteredPosts, getPostIsPremium]
  );
  const getLikeCount = useCallback((post: Post) => {
    const count = likesByPostId[post.id]?.count;
    if (typeof count === 'number') {
      return count;
    }
    return post.likes ?? 0;
  }, [likesByPostId]);
  const getCommentCount = useCallback((post: Post) => {
    const count = commentCountsByPostId[post.id];
    if (typeof count === 'number') {
      return count;
    }
    const list = commentsByPostId[post.id];
    if (list) {
      return list.length;
    }
    return post.commentsCount ?? post.comments ?? 0;
  }, [commentCountsByPostId, commentsByPostId]);

  // Helper to enhance comments with like counts and replies
  const getEnhancedComments = useCallback((postId: string): Comment[] => {
    const comments = commentsByPostId[postId] || [];
    return comments.map((comment) => ({
      ...comment,
      likesCount: commentLikesState[comment.id]?.count ?? 0,
      isLiked: commentLikesState[comment.id]?.liked ?? false,
      likeId: commentLikesState[comment.id]?.likeId,
      replies: commentRepliesState[comment.id] || comment.replies || [],
      replyCount: commentRepliesState[comment.id] ? commentRepliesState[comment.id].length : (comment.replyCount ?? comment.replies?.length ?? 0)
    }));
  }, [commentsByPostId, commentLikesState, commentRepliesState]);

  const repostScores = useMemo(() => {
    if (currentView !== 'feed') {
      return [];
    }
    if (!currentUserId || repostHighlights.length === 0) {
      return [];
    }
    return rankRepostHighlights(boostedFeedPosts, {
      now: relativeNow,
      targetUserId: currentUserId,
      targetUsername: currentUsername,
      highlights: repostHighlights,
      followRecords,
      getLikeCount,
      getCommentCount
    });
  }, [
    currentView,
    currentUserId,
    currentUsername,
    repostHighlights,
    boostedFeedPosts,
    followRecords,
    relativeNow,
    getLikeCount,
    getCommentCount
  ]);
  const feedRanking = useMemo(() => {
    if (currentView !== 'feed') {
      return { orderedPosts: boostedFeedPosts, highlightIds: new Set<string>(), highlightMeta: {} };
    }
    return applyRepostRanking(boostedFeedPosts, repostScores, { maxHighlights: 5 });
  }, [currentView, boostedFeedPosts, repostScores]);
  const feedOrderedPosts = feedRanking.orderedPosts;
  const repostHighlightIds = feedRanking.highlightIds;
  const exploreScores = useMemo(() => {
    if (currentView !== 'explore') {
      return [];
    }

    if (!Array.isArray(filteredPosts)) {
      return [];
    }

    return rankExplorePosts(filteredPosts, {
      now: relativeNow,
      getLikeCount,
      getCommentCount,
      isPremiumPost: getPostIsPremium
    });
  }, [filteredPosts, currentView, relativeNow, getLikeCount, getCommentCount, getPostIsPremium]);
  const exploreHighlightIds = useMemo(() => getExploreHighlightIds(exploreScores, { maxCount: 5 }), [exploreScores]);
  const exploreRankedPosts = useMemo(() => {
    const premiumPosts: Post[] = [];
    const standardPosts: Post[] = [];
    exploreScores.forEach((entry) => {
      if (getPostIsPremium(entry.post)) {
        premiumPosts.push(entry.post);
      } else {
        standardPosts.push(entry.post);
      }
    });
    return mergeWithPremiumPriority(premiumPosts, standardPosts, PREMIUM_VISIBILITY_WEIGHT);
  }, [exploreScores, getPostIsPremium]);
  const exploreVisiblePosts = useMemo(
    () => exploreRankedPosts.slice(0, exploreVisibleCount),
    [exploreRankedPosts, exploreVisibleCount]
  );
  const hasMoreExplorePosts = exploreVisibleCount < exploreRankedPosts.length;

  // Calculate trending categories based on real post counts
  const trendingItems = useMemo(() => {
    // 1. Calculate Category Counts
    const categoryCounts: Record<string, number> = {};
    const hashtagCounts: Record<string, number> = {};

    posts.forEach(post => {
      // Categories
      if (post.categorySlug) {
        categoryCounts[post.categorySlug] = (categoryCounts[post.categorySlug] || 0) + 1;
      }

      // Hashtags (Extract from content)
      if (post.content) {
        // Regex for hashtags supporting unicode (Turkish chars)
        // Matches # followed by any letter, number, or underscore
        const tags = post.content.match(/#[\p{L}\p{N}_]+/gu);
        if (tags) {
          tags.forEach(tag => {
            // Normalize tag (lowercase or keep as is? User usually prefers display as typed, but counting should be case-insensitive?)
            // Let's count case-insensitively but store display? standard is usually lowercase for sorting
            const normalized = tag.toLowerCase();
            hashtagCounts[normalized] = (hashtagCounts[normalized] || 0) + 1;
          });
        }
      }
    });

    const categoryTrends = filterCategories
      .filter(cat => cat.slug !== 'all')
      .map(cat => ({
        type: 'category',
        slug: cat.slug,
        label: cat.label,
        count: categoryCounts[cat.slug] || 0,
        sortKey: categoryCounts[cat.slug] || 0 // Explicit for sorting
      }));

    const hashtagTrends = Object.entries(hashtagCounts).map(([tag, count]) => ({
      type: 'hashtag',
      slug: tag, // key for identification
      label: tag, // display label (e.g. #foo)
      count,
      sortKey: count // Explicit for sorting
    }));

    // Combine, sort by count descending, taking top 10 total? Or top 5 of each?
    // User: "The fake hashtags here will remain... The most frequently used hashtags should be added here."
    // Let's just put Categories FIRST (as they are "Trend Topics" usually) then Hashtags?
    // Or interleave by popularity? "Most engaged" implies popularity.
    // Let's sort all by count.

    return [...categoryTrends, ...hashtagTrends]
      .sort((a, b) => b.sortKey - a.sortKey)
      .slice(0, 10); // Show top 10 items mixed

  }, [posts, filterCategories]);

  // Handle post selection/navigation
  useEffect(() => {
    // If we are on post-details view but have no selectedPostId (e.g. refresh), try to parse from URL
    if (currentView === 'post-details' && !selectedPostId) {
      const parts = location.pathname.split('/');
      const id = parts[parts.length - 1]; // /post/123
      if (id) setSelectedPostId(id);
    }
  }, [currentView, location.pathname, selectedPostId]);

  const handlePostClick = (post: Post) => {
    // Don't navigate if selecting text (handled in PostCard but good specific check here too?)
    // PostCard handles the selection check.
    setSelectedPostId(post.id);
    navigate(`/post/${post.id}`);
  };

  const buildSocialHref = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
      return '';
    }
    return `https://${trimmed}`;
  };

  const readSocialField = (record: NocoSocialLink | null, key: keyof NocoSocialLink, fallbackKey: string) => {
    if (!record) {
      return '';
    }
    const direct = record[key];
    if (typeof direct === 'string') {
      return direct.trim();
    }
    const fallback = (record as Record<string, unknown>)[fallbackKey];
    if (typeof fallback === 'string') {
      return fallback.trim();
    }
    return '';
  };

  const mapSocialRecord = (record: NocoSocialLink | null): SocialLinks => ({
    instagramUrl: readSocialField(record, 'instagram_url', 'instagramUrl'),
    telegramUrl: readSocialField(record, 'telegram_url', 'telegramUrl'),
    whatsappUrl: readSocialField(record, 'whatsapp_url', 'whatsappUrl'),
    tiktokUrl: readSocialField(record, 'tiktok_url', 'tiktokUrl')
  });

  const activeSocialLinks = isOwnProfile ? socialLinks : selectedProfileLinks;
  const profileSocialItems = useMemo(() => {
    const items = [
      { key: 'instagram', label: t('settingsSocialInstagramLabel'), value: activeSocialLinks.instagramUrl, icon: Instagram, accent: 'accent-amber' },
      { key: 'telegram', label: t('settingsSocialTelegramLabel'), value: activeSocialLinks.telegramUrl, icon: Send, accent: 'accent-mist' },
      { key: 'whatsapp', label: t('settingsSocialWhatsappLabel'), value: activeSocialLinks.whatsappUrl, icon: MessageCircle, accent: 'accent-sage' },
      { key: 'tiktok', label: t('settingsSocialTiktokLabel'), value: activeSocialLinks.tiktokUrl, icon: Music2, accent: 'accent-rose' }
    ];

    return items
      .map((item) => {
        const raw = item.value.trim();
        if (!raw) {
          return null;
        }
        const href = buildSocialHref(raw);
        if (!href) {
          return null;
        }
        return {
          ...item,
          href,
          display: raw
        };
      })
      .filter((item): item is { key: string; label: string; value: string; href: string; display: string; icon: typeof Instagram; accent: string } => Boolean(item));
  }, [activeSocialLinks, t]);

  // Hook must be before conditional returns to avoid "Rendered fewer hooks than expected" error
  useEffect(() => {
    const allowedViews: View[] = [
      'login',
      'register',
      'rules',
      'feed',
      'explore',
      'forgot-password'
    ];
    if (!isAuthenticated && !allowedViews.includes(currentView)) {
      setCurrentView('login');
    }
  }, [isAuthenticated, currentView, setCurrentView]);

  useEffect(() => {
    writeStoredLocale(locale);
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.lang = locale;
    document.documentElement.dir = getLocaleDirection(locale);
  }, [locale]);

  useEffect(() => {
    writeStoredTheme(theme);
    if (typeof document === 'undefined') {
      return;
    }
    document.body.classList.remove('theme-dark', 'theme-art');
    document.body.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-art');
  }, [theme]);

  // Update document.title based on current route
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const titles: Record<View, string> = {
      'feed': 'Home - Oroya',
      'explore': 'Explore - Oroya',
      'search': 'Search - Oroya',
      'chats': 'Chats - Oroya',
      'notifications': 'Notifications - Oroya',
      'login': 'Login - Oroya',
      'register': 'Register - Oroya',
      'rules': 'Rules - Oroya',
      'create-post': 'Create Post - Oroya',
      'profile': isOwnProfile ? 'My Profile - Oroya' : `${activeProfile.displayName} - Oroya`,
      'settings': 'Settings - Oroya',
      'profile-settings': 'Profile Settings - Oroya',
      'post-details': 'Post - Oroya',
      'subscription': 'Subscribe - Oroya',
      'complete-profile': 'Complete Profile - Oroya',
      'forgot-password': 'Forgot Password - Oroya'
    };
    document.title = titles[currentView] || 'Mindless - Share Your Thoughts';
  }, [currentView, isOwnProfile, activeProfile.displayName]);

  useEffect(() => {
    if (!isCategoryMenuOpen || typeof document === 'undefined') {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCategoryMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isCategoryMenuOpen, isProfileMenuOpen]);

  // Check privacy status when viewing a profile
  useEffect(() => {
    if (currentView !== 'profile' || isOwnProfile) {
      setSelectedProfileIsPrivate(false);
      setViewerIsFollowing(false);
      setIsLoadingPrivacy(false);
      return;
    }

    const targetUserId = activeProfile.userId;
    if (!targetUserId) {
      return;
    }

    const checkPrivacy = async () => {
      setIsLoadingPrivacy(true);
      try {
        const privacyRecord = await getPrivacy(targetUserId);
        const isPrivate = privacyRecord?.is_private === true ||
          privacyRecord?.is_private === 1 ||
          privacyRecord?.is_private === '1' ||
          privacyRecord?.is_private === 'true';
        setSelectedProfileIsPrivate(isPrivate);

        if (isPrivate && currentUserId) {
          const isFollowing = await checkFollowRelation(currentUserId, targetUserId);
          setViewerIsFollowing(isFollowing);
        } else {
          setViewerIsFollowing(false);
        }
      } catch (error) {
        console.warn('[Privacy] Error checking privacy:', error);
        setSelectedProfileIsPrivate(false);
        setViewerIsFollowing(false);
      } finally {
        setIsLoadingPrivacy(false);
      }
    };

    checkPrivacy();
  }, [currentView, isOwnProfile, activeProfile.userId, currentUserId]);

  useEffect(() => {
    if (currentView !== 'explore') {
      return;
    }

    setExploreVisibleCount(EXPLORE_PAGE_SIZE);
  }, [currentView, selectedCategorySlug]);

  useEffect(() => {
    const shouldTick = currentView === 'feed' || currentView === 'explore' || currentView === 'profile';
    if (!shouldTick) {
      return;
    }

    setRelativeNow(Date.now());
    const interval = window.setInterval(() => {
      setRelativeNow(Date.now());
    }, RELATIVE_TIME_REFRESH_INTERVAL);

    return () => {
      window.clearInterval(interval);
    };
  }, [currentView]);

  useEffect(() => {
    if (currentView !== 'explore') {
      return;
    }
    if (!hasMoreExplorePosts) {
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sentinel = exploreSentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setExploreVisibleCount((prev) => Math.min(prev + EXPLORE_PAGE_SIZE, exploreRankedPosts.length));
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [currentView, hasMoreExplorePosts, exploreRankedPosts.length]);

  const loadFeedPosts = useCallback(async (reset = false) => {
    if (!isPostsConfigured()) {
      setPostsError(t('errorMissingPostsConfig'));
      return;
    }

    if (isLoadingPosts) {
      return;
    }

    if (!reset && !feedHasMore) {
      return;
    }

    const nextOffset = reset ? 0 : feedOffset;

    if (reset) {
      setPosts([]);
      setFeedOffset(0);
      setFeedHasMore(true);
      setLikesByPostId({});
      setCommentCountsByPostId({});
      setRepostCountsByPostId({});
    }

    setIsLoadingPosts(true);
    setPostsError(null);

    try {
      const result = await loadFeedBatch({
        viewerId: currentUserId || undefined,
        offset: nextOffset,
        locale,
        t,
        verifiedUserIds: verifiedUserIdsRef.current,
        includeRepostCounts: true
      });
      setPosts((prev) => (reset ? result.posts : [...prev, ...result.posts]));
      setFeedOffset(result.nextOffset);
      setFeedHasMore(result.hasMore);
      setFeedLoaded(true);
      setLikesByPostId((prev) => ({ ...prev, ...result.likesByPostId }));
      setCommentCountsByPostId((prev) => ({ ...prev, ...result.commentCountsByPostId }));
      setRepostCountsByPostId((prev) => ({ ...prev, ...result.repostCountsByPostId }));
    } catch (error) {
      setPostsError(error instanceof Error ? error.message : t('errorLoadPosts'));
    } finally {
      setIsLoadingPosts(false);
    }
  }, [currentUserId, feedHasMore, feedOffset, isLoadingPosts, locale, t]);

  const loadProfilePosts = useCallback(async (reset = false) => {
    if (!isPostsConfigured()) {
      setPostsError(t('errorMissingPostsConfig'));
      return;
    }

    const profileUserId = activeProfile.userId ? activeProfile.userId.trim() : '';
    if (!profileUserId) {
      setProfileLoadedPosts([]);
      setProfileHasMore(false);
      setProfileOffset(0);
      setProfileLoadedUserId('');
      return;
    }

    if (isLoadingProfilePosts) {
      return;
    }

    if (!reset && !profileHasMore) {
      return;
    }

    const nextOffset = reset ? 0 : profileOffset;

    if (reset) {
      setProfileLoadedPosts([]);
      setProfileOffset(0);
      setProfileHasMore(true);
    }

    setIsLoadingProfilePosts(true);

    try {
      const result = await loadProfileBatch({
        viewerId: currentUserId || undefined,
        authorId: profileUserId,
        offset: nextOffset,
        locale,
        t,
        verifiedUserIds: verifiedUserIdsRef.current
      });
      setProfileLoadedPosts((prev) => (reset ? result.posts : [...prev, ...result.posts]));
      setProfileOffset(result.nextOffset);
      setProfileHasMore(result.hasMore);
      setProfileLoadedUserId(profileUserId);
      setLikesByPostId((prev) => ({ ...prev, ...result.likesByPostId }));
      setCommentCountsByPostId((prev) => ({ ...prev, ...result.commentCountsByPostId }));
      setRepostCountsByPostId((prev) => ({ ...prev, ...result.repostCountsByPostId }));
    } catch (error) {
      setPostsError(error instanceof Error ? error.message : t('errorLoadPosts'));
    } finally {
      setIsLoadingProfilePosts(false);
    }
  }, [activeProfile.userId, currentUserId, isLoadingProfilePosts, locale, profileHasMore, profileOffset, t]);

  const loadFollows = async (force = false) => {
    if (!isFollowsConfigured()) {
      setFollowsError('Follow data is unavailable.');
      return;
    }

    if (followsLoaded && !force) {
      return;
    }

    if (isLoadingFollows) {
      return;
    }

    setIsLoadingFollows(true);
    setFollowsError(null);

    try {
      const records = await listFollows();
      setFollowRecords(records);
      setFollowsLoaded(true);
    } catch (error) {
      setFollowsError(error instanceof Error ? error.message : 'Unable to load follow data.');
    } finally {
      setIsLoadingFollows(false);
    }
  };

  const loadProfileLikes = useCallback(async (force = false) => {
    if (!isLikesConfigured()) {
      setLikesError(t('errorMissingLikesConfig'));
      return;
    }

    const profileUserId = activeProfile.userId ? activeProfile.userId.trim() : '';
    if (!profileUserId) {
      setProfileLikeRecords([]);
      setProfileLikesLoadedUserId('');
      return;
    }

    if (isLoadingProfileLikes) {
      return;
    }

    if (!force && profileLikesLoadedUserId === profileUserId) {
      return;
    }

    setIsLoadingProfileLikes(true);
    setLikesError(null);

    try {
      const likes = await listLikes({ userId: profileUserId, limit: 1000, offset: 0 });
      setProfileLikeRecords(likes);
      setProfileLikesLoadedUserId(profileUserId);
    } catch (error) {
      setLikesError(error instanceof Error ? error.message : t('errorLoadLikes'));
    } finally {
      setIsLoadingProfileLikes(false);
    }
  }, [activeProfile.userId, isLoadingProfileLikes, profileLikesLoadedUserId, t]);

  const loadNotificationsData = useCallback(async (force = false) => {
    if (!currentUserId || !isAuthenticated) {
      setNotifications([]);
      setNotificationsLoaded(true);
      return;
    }

    if (!force && notificationsLoaded) {
      return;
    }

    setIsLoadingNotifications(true);
    setNotificationsLoaded(false);

    try {
      const items = await loadNotifications({
        currentUserId,
        currentUsername,
        currentFullName: authUser?.full_name || '',
        locale,
        t,
        verifiedUserIds: verifiedUserIdsRef.current
      });
      setNotifications(items);
      setNotificationsLoaded(true);
    } catch (error) {
      console.warn('[Notifications] Failed to load notifications:', error);
      setNotifications([]);
    } finally {
      setIsLoadingNotifications(false);
    }
  }, [currentUserId, currentUsername, authUser?.full_name, isAuthenticated, locale, notificationsLoaded, t]);

  const handleLoadReplies = async (commentId: string) => {
    if (commentRepliesState[commentId] && commentRepliesState[commentId].length > 0) {
      return; // Already loaded
    }

    try {
      const replies = await listCommentReplies(commentId);

      const mappedReplies: CommentReply[] = replies.map(reply => ({
        id: String(reply.Id || (reply as any).id || reply.or || ''),
        parentCommentId: String(reply.parent_comment_id || ''),
        postId: String(reply.post_id || ''),
        userId: String(reply.user_id || ''),
        username: String(reply.username || ''),
        user: {
          name: String(reply.username || t('userAnonymous')),
          handle: `@${String(reply.username || 'user')}`,
          avatarUrl: undefined,
          verified: verifiedUserIdsRef.current.has(String(reply.user_id || ''))
        },
        text: String(reply.reply_text || ''),
        createdAt: String(reply.created_or || reply.updated_or || new Date().toISOString())
      }));

      mappedReplies.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      setCommentRepliesState(prev => ({
        ...prev,
        [commentId]: mappedReplies
      }));
    } catch (error) {
      console.error('Failed to load replies for comment', commentId, error);
    }
  };

  const refreshLikeStateForPost = async (postId: string) => {
    if (!postId || !currentUserId) {
      return;
    }

    try {
      const summary = await listLikeSummaries([postId], currentUserId);
      const liked = summary.likedPostIds.includes(postId);
      const count = summary.counts?.[postId] ?? 0;
      const likeId = summary.viewerLikeIds?.[postId];
      setLikesByPostId((prev) => ({
        ...prev,
        [postId]: { count, liked, likeId }
      }));
    } catch (error) {
      console.warn('[Likes] Failed to refresh like state:', error);
    }
  };

  // Track failed post loads to avoid loops
  const failedPostLoadsRef = useRef(new Set<string>());

  // Load single post if viewing details and missing from state
  useEffect(() => {
    if (currentView === 'post-details' && selectedPostId && !postsById.has(selectedPostId)) {
      if (failedPostLoadsRef.current.has(selectedPostId)) {
        return;
      }

      setIsLoadingPosts(true);

      const loadSingle = async () => {
        try {
          const record = await getPost(selectedPostId);
          if (record) {
            const mapped = mapPostRecord(record, locale, t, verifiedUserIdsRef.current);
            let mappedWithMedia = mapped;
            try {
              const mediaKeys = new Set([mapped.id]);
              if (mapped.recordId && mapped.recordId !== mapped.id) {
                mediaKeys.add(mapped.recordId);
              }
              const mediaByPostId = await listPostMedia(Array.from(mediaKeys));
              const media = mediaByPostId[mapped.id] || (mapped.recordId ? mediaByPostId[mapped.recordId] : undefined);
              if (media && media.length > 0) {
                mappedWithMedia = { ...mapped, media };
              }
            } catch (error) {
              console.warn('[MEDIA] Failed to load media for post:', error);
            }
            setPosts(prev => {
              if (prev.some(p => p.id === mappedWithMedia.id)) return prev;
              return [...prev, mappedWithMedia];
            });

            // Fetch metrics for the single post
            Promise.all([
              listLikeSummaries([selectedPostId], currentUserId),
              listCommentCounts([selectedPostId]),
              listRepostCounts([selectedPostId])
            ]).then(([likeSum, commentCounts, repostCounts]) => {
              setLikesByPostId(prev => ({
                ...prev,
                [selectedPostId]: {
                  count: likeSum.counts[selectedPostId] || 0,
                  liked: likeSum.likedPostIds.includes(selectedPostId)
                }
              }));
              setCommentCountsByPostId(prev => ({ ...prev, ...commentCounts }));
              setRepostCountsByPostId(prev => ({ ...prev, ...repostCounts }));
            }).catch(console.warn);

          } else {
            failedPostLoadsRef.current.add(selectedPostId);
          }
        } catch (err) {
          console.error(err);
          failedPostLoadsRef.current.add(selectedPostId);
        } finally {
          setIsLoadingPosts(false);
        }
      };
      loadSingle();
    }
  }, [currentView, selectedPostId, postsById, locale, t]);

  const loadCommentsForPost = useCallback(async (postId: string, force = false) => {
    if (!isCommentsConfigured()) {
      setCommentsError(t('errorMissingCommentsConfig'));
      return;
    }

    if (!postId) {
      return;
    }

    if (!force && loadedCommentsRef.current.has(postId)) {
      return;
    }

    setIsLoadingComments(true);
    setCommentsError(null);

    try {
      const result = await fetchCommentsForPost({
        postId,
        t,
        verifiedUserIds: verifiedUserIdsRef.current,
        currentUserId
      });
      setCommentsByPostId((prev) => ({ ...prev, [postId]: result.comments }));
      setCommentLikesState((prev) => ({ ...prev, ...result.commentLikesState }));
      setCommentCountsByPostId((prev) => ({
        ...prev,
        [postId]: result.comments.length
      }));
      loadedCommentsRef.current.add(postId);
    } catch (error) {
      setCommentsError(error instanceof Error ? error.message : t('errorLoadComments'));
    } finally {
      setIsLoadingComments(false);
    }
  }, [currentUserId, t]);

  const loadReposts = async (force = false): Promise<RepostHighlight[] | null> => {
    if (!isRepostsConfigured()) {
      setRepostError('Repost data is unavailable.');
      return null;
    }

    if (!currentUserId) {
      return null;
    }

    if (repostsLoaded && !force) {
      return repostHistory;
    }

    if (isLoadingReposts) {
      return repostHistory;
    }

    setIsLoadingReposts(true);
    setRepostError(null);

    try {
      const [targeted, history] = await Promise.all([
        loadRepostHighlightsForUser(currentUserId),
        loadRepostHistoryForUser(currentUserId)
      ]);
      setRepostHighlights(targeted);
      setRepostHistory(history);
      setRepostsLoaded(true);
      return history;
    } catch (error) {
      setRepostError(error instanceof Error ? error.message : 'Unable to load repost data.');
      return null;
    } finally {
      setIsLoadingReposts(false);
    }
  };

  const loadSocialLinks = async () => {
    if (!isSocialConfigured()) {
      return;
    }

    if (!currentUserId) {
      return;
    }

    setIsLoadingSocialLinks(true);

    try {
      const record = await getSocialLinks(currentUserId);
      setSocialLinks(mapSocialRecord(record));
    } catch (error) {
      setSocialLinks({ ...EMPTY_SOCIAL_LINKS });
    } finally {
      setIsLoadingSocialLinks(false);
      setSocialLinksLoaded(true);
    }
  };

  const loadVerifiedUsers = async (force = false) => {
    if (verifiedUsersLoaded && !force) {
      return;
    }

    try {
      const users = await listVerifiedUsers();

      // Check both userId and user_id field names (database may use snake_case)
      const ids = new Set<string>();
      const byId: Record<string, NocoVerifiedUser> = {};
      users.forEach((u) => {
        const rawU = u as Record<string, unknown>;
        const userId = String(rawU.userId || rawU.user_id || '').trim();
        if (userId) {
          ids.add(userId);
          byId[userId] = u;
        }
      });

      setVerifiedUserIds(ids);
      setVerifiedUsersById(byId);
      setVerifiedUsersLoaded(true);
    } catch (e) {
      console.warn("Failed to load verified users", e);
    }
  };

  useEffect(() => {
    if (!location.pathname.startsWith('/payment-success')) {
      return;
    }
    if (paymentRefreshRef.current) {
      return;
    }
    paymentRefreshRef.current = true;

    const refreshAfterPayment = async () => {
      try {
        await Promise.all([
          loadVerifiedUsers(true),
          loadFeedPosts(true),
          (async () => {
            if (!authUser) {
              return;
            }
            const username = String(authUser.username || '').trim();
            const email = String(authUser.email || '').trim();
            if (!username || !email) {
              return;
            }
            const result = await verifyAccount({ username, email });
            if (result.ok) {
              const safeUser = { ...authUser, ...result.user };
              delete (safeUser as { password_hash?: string }).password_hash;
              setAuthUser(safeUser);
              writeStoredUser(safeUser);
            }
          })()
        ]);
      } catch (error) {
        console.warn('[Payment Success] Failed to refresh after payment:', error);
      } finally {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('subscription_pending');
          window.localStorage.removeItem('blockbee_payment_session');
        }
        navigate('/');
      }
    };

    refreshAfterPayment();
  }, [authUser, loadFeedPosts, loadVerifiedUsers, location.pathname, navigate]);

  useEffect(() => {
    if (!authUser) {
      authRefreshRef.current = false;
      return;
    }
    if (authRefreshRef.current) {
      return;
    }
    const username = String(authUser.username || '').trim();
    const email = String(authUser.email || '').trim();
    if (!username || !email) {
      return;
    }
    authRefreshRef.current = true;
    verifyAccount({ username, email })
      .then((result) => {
        if (!result.ok) {
          return;
        }
        const safeUser = { ...authUser, ...result.user };
        delete (safeUser as { password_hash?: string }).password_hash;
        setAuthUser(safeUser);
        writeStoredUser(safeUser);
      })
      .catch((error) => {
        console.warn('[Auth Refresh] Failed to refresh user:', error);
      });
  }, [authUser]);

  // Re-map posts when verifiedUserIds changes
  useEffect(() => {
    setPosts(prev => prev.map(post => {
      const isVerified = post.authorId && verifiedUserIds.has(post.authorId);
      const shouldVerify = Boolean(isVerified || post.isPremium);
      if (post.user.verified === shouldVerify) return post;
      return {
        ...post,
        user: { ...post.user, verified: shouldVerify }
      };
    }));
    setProfileLoadedPosts(prev => prev.map(post => {
      const isVerified = post.authorId && verifiedUserIds.has(post.authorId);
      const shouldVerify = Boolean(isVerified || post.isPremium);
      if (post.user.verified === shouldVerify) return post;
      return {
        ...post,
        user: { ...post.user, verified: shouldVerify }
      };
    }));
  }, [verifiedUserIds]);

  // Re-map comments when verifiedUserIds changes
  useEffect(() => {
    setCommentsByPostId(prev => {
      const next = { ...prev };
      let hasChanges = false;
      Object.keys(next).forEach(postId => {
        const comments = next[postId];
        const updatedComments = comments.map(comment => {
          const isVerified = comment.userId && verifiedUserIds.has(comment.userId);
          if (comment.user.verified === isVerified) return comment;
          return {
            ...comment,
            user: { ...comment.user, verified: !!isVerified }
          };
        });

        // Simple check if anything changed (identity check won't work perfectly here without deep compare, but this is safe enough)
        // Optimization: checking if any verification status changed
        const changed = updatedComments.some((c, i) => c.user.verified !== comments[i].user.verified);
        if (changed) {
          next[postId] = updatedComments;
          hasChanges = true;
        }
      });
      return hasChanges ? next : prev;
    });
  }, [verifiedUserIds]);

  // Reset or refresh user-specific state when auth changes
  useEffect(() => {
    setNotificationsLoaded(false);
    setProfileLikesLoadedUserId('');
    setProfileLikeRecords([]);
    setSocialLinksLoaded(false);
    setFollowsLoaded(false);
    setRepostsLoaded(false);

    if (isAuthenticated && currentUserId) {
      setFeedLoaded(false);
      setProfileLoadedUserId('');
      return;
    }

    setSocialLinks({ ...EMPTY_SOCIAL_LINKS });
    setIsLoadingSocialLinks(false);
    setFollowRecords([]);
    setIsLoadingFollows(false);
    setRepostHighlights([]);
    setRepostHistory([]);
    setRepostPendingIds({});
    setRepostError(null);
    setIsLoadingReposts(false);
    setLikesByPostId((prev) => {
      const next: Record<string, LikeState> = {};
      Object.keys(prev).forEach((postId) => {
        next[postId] = { count: prev[postId].count, liked: false, likeId: undefined };
      });
      return next;
    });
  }, [isAuthenticated, currentUserId]);

  useEffect(() => {
    setFeedLoaded(false);
    setNotificationsLoaded(false);
  }, [locale]);

  useEffect(() => {
    if (verifiedUsersLoaded || verifiedUserIdsRef.current.size > 0) {
      return;
    }
    if (isAuthenticated) {
      loadVerifiedUsers();
      return;
    }
    const shouldLoad =
      currentView === 'profile'
      || currentView === 'post-details'
      || currentView === 'notifications'
      || currentView === 'search';
    if (shouldLoad) {
      loadVerifiedUsers();
    }
  }, [currentView, isAuthenticated, verifiedUsersLoaded]);

  useEffect(() => {
    if (currentView !== 'feed' && currentView !== 'explore') {
      return;
    }
    if (!feedLoaded) {
      loadFeedPosts(true);
    }
  }, [currentView, feedLoaded, loadFeedPosts]);

  useEffect(() => {
    if (currentView !== 'feed') {
      return;
    }

    setFeedAutoLoadEnabled(false);

    const enableAutoLoad = () => {
      setFeedAutoLoadEnabled(true);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      if (key === 'PageDown' || key === 'End' || key === 'ArrowDown' || key === ' ') {
        enableAutoLoad();
      }
    };

    window.addEventListener('wheel', enableAutoLoad, { passive: true });
    window.addEventListener('touchmove', enableAutoLoad, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', enableAutoLoad);
      window.removeEventListener('touchmove', enableAutoLoad);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentView]);

  useEffect(() => {
    if (currentView !== 'feed') {
      return;
    }
    if (!feedAutoLoadEnabled) {
      return;
    }
    if (!feedHasMore) {
      return;
    }
    if (isLoadingPosts) {
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sentinel = feedSentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadFeedPosts(false);
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [currentView, feedAutoLoadEnabled, feedHasMore, isLoadingPosts, loadFeedPosts]);

  useEffect(() => {
    if (currentView !== 'profile') {
      return;
    }
    if (profileTab !== 'posts') {
      return;
    }
    const profileUserId = activeProfile.userId ? activeProfile.userId.trim() : '';
    if (!profileUserId) {
      return;
    }
    if (profileLoadedUserId !== profileUserId) {
      loadProfilePosts(true);
    }
  }, [activeProfile.userId, currentView, loadProfilePosts, profileLoadedUserId, profileTab]);

  useEffect(() => {
    const profileUserId = activeProfile.userId ? activeProfile.userId.trim() : '';
    if (!profileUserId) {
      setProfileLikeRecords([]);
      setProfileLikesLoadedUserId('');
      return;
    }
    if (profileLikesLoadedUserId && profileLikesLoadedUserId !== profileUserId) {
      setProfileLikeRecords([]);
      setProfileLikesLoadedUserId('');
    }
  }, [activeProfile.userId, profileLikesLoadedUserId]);

  useEffect(() => {
    if (currentView !== 'profile' || profileTab !== 'likes') {
      return;
    }
    loadProfileLikes();
  }, [currentView, loadProfileLikes, profileTab]);

  useEffect(() => {
    if (currentView !== 'notifications') {
      return;
    }
    loadNotificationsData();
  }, [currentView, loadNotificationsData]);

  useEffect(() => {
    if (!isAuthenticated || !currentUserId) {
      return;
    }
    const shouldLoad = currentView === 'profile' || currentView === 'search';
    if (!shouldLoad) {
      return;
    }
    if (followsLoaded || isLoadingFollows) {
      return;
    }
    loadFollows();
  }, [currentView, followsLoaded, isAuthenticated, isLoadingFollows, currentUserId]);

  useEffect(() => {
    if (!isAuthenticated || !currentUserId) {
      return;
    }
    const shouldLoad = currentView === 'settings' || (currentView === 'profile' && isOwnProfile);
    if (!shouldLoad) {
      return;
    }
    if (socialLinksLoaded || isLoadingSocialLinks) {
      return;
    }
    loadSocialLinks();
  }, [currentView, isAuthenticated, currentUserId, isOwnProfile, isLoadingSocialLinks, socialLinksLoaded]);

  useEffect(() => {
    // Current view check: Allow loading on feed, explore, profile, and post-details
    const allowedViews = ['feed', 'explore', 'profile', 'post-details'];
    if (!allowedViews.includes(currentView)) {
      return;
    }

    // Additional Profile check: if on profile, only load if tab is posts (default)
    if (currentView === 'profile' && profileTab !== 'posts') {
      return;
    }

    if (!isAuthenticated || !currentUserId) {
      return;
    }

    if (repostsLoaded || isLoadingReposts) {
      return;
    }
    loadReposts();
  }, [currentView, currentUserId, isAuthenticated, isLoadingReposts, profileTab, repostsLoaded]);

  useEffect(() => {
    if (currentView !== 'post-details' || !selectedPostId) {
      return;
    }
    loadCommentsForPost(selectedPostId);
  }, [currentView, loadCommentsForPost, selectedPostId]);

  useEffect(() => {
    if (!selectedProfile || isOwnProfile) {
      setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });
      setIsLoadingSelectedProfileLinks(false);
      return;
    }

    if (!isSocialConfigured()) {
      setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });
      setIsLoadingSelectedProfileLinks(false);
      return;
    }

    const profileUserId = selectedProfile.userId ? selectedProfile.userId.trim() : '';
    if (!profileUserId) {
      setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });
      setIsLoadingSelectedProfileLinks(false);
      return;
    }

    let isCancelled = false;
    setIsLoadingSelectedProfileLinks(true);
    setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });

    getSocialLinks(profileUserId)
      .then((record) => {
        if (isCancelled) {
          return;
        }
        setSelectedProfileLinks(mapSocialRecord(record));
      })
      .catch(() => {
        if (isCancelled) {
          return;
        }
        setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });
      })
      .finally(() => {
        if (isCancelled) {
          return;
        }
        setIsLoadingSelectedProfileLinks(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [isOwnProfile, selectedProfile]);

  // Load repost history for the active profile (to show their reposts on their profile)


  useEffect(() => {
    if (currentView !== 'profile') {
      return;
    }
    if (profileTab !== 'posts') {
      return;
    }
    const targetUserId = activeProfile.userId;
    if (!targetUserId) {
      setActiveProfileRepostHistory([]);
      return;
    }

    if (isOwnProfile && isAuthenticated && repostHistory.length > 0) {
      setActiveProfileRepostHistory(repostHistory);
      return;
    }

    setIsLoadingActiveProfileReposts(true);
    let isCancelled = false;

    // We assume loadRepostHistoryForUser is available (imported above)
    loadRepostHistoryForUser(targetUserId)
      .then(history => {
        if (!isCancelled) {
          setActiveProfileRepostHistory(history);
        }
      })
      .catch(err => {
        console.warn("Failed to load active profile repost history", err);
        if (!isCancelled) {
          setActiveProfileRepostHistory([]);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingActiveProfileReposts(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [activeProfile.userId, currentView, isOwnProfile, isAuthenticated, profileTab, repostHistory]);


  const handleRefresh = () => {
    setNotificationsLoaded(false);
    loadFeedPosts(true);
    if (currentUserId) {
      loadFollows(true);
      loadReposts(true);
    }
  };

  const handleCategorySelect = (slug: string) => {
    setSelectedCategorySlug(slug);
    setIsCategoryMenuOpen(false);
  };

  const handleCreatePost = async (payload: CreatePostPayload) => {
    if (isPosting || postingRef.current) {
      return;
    }

    if (!authUser) {
      setPostsError(t('errorLoginRequiredPost'));
      return;
    }

    if (!currentUserId) {
      setPostsError(t('errorMissingUserIdPost'));
      return;
    }

    if (!isPostsConfigured()) {
      setPostsError(t('errorMissingPostsConfig'));
      return;
    }

    postingRef.current = true;
    setIsPosting(true);
    setPostsError(null);
    setShowProgressBar(true); // Progress bar'ı göster

    try {
      const sanitizedPayload = sanitizePostPayload(payload);
      if (!sanitizedPayload.title || !sanitizedPayload.content || !sanitizedPayload.categorySlug) {
        setPostsError(t('errorCreatePost'));
        return;
      }

      const storedContent = buildStoredPostContent(sanitizedPayload);
      const record = await createPost({
        userId: currentUserId,
        username: currentUsername,
        content: storedContent,
        categorySlug: sanitizedPayload.categorySlug
      });
      const newPost = mapPostRecord({
        ...record,
        user_id: currentUserId,
        category_slug: sanitizedPayload.categorySlug
      }, locale, t, verifiedUserIds);
      const mediaToUpload = (sanitizedPayload.media || []).filter((item) => item && item.url);
      if (mediaToUpload.length > 0) {
        newPost.media = mediaToUpload;
      }

      console.log(' Created new post:', {
        postId: newPost.id,
        authorId: newPost.authorId,
        currentUserId,
        verifiedUserIds: Array.from(verifiedUserIds),
        isInVerifiedSet: currentUserId && verifiedUserIds.has(currentUserId),
        userVerifiedFlag: newPost.user.verified
      });

      // Explicitly set verified status to ensure it's applied
      const isCurrentUserVerified = currentUserId ? verifiedUserIdsRef.current.has(currentUserId) : false;
      if (newPost.user.verified !== isCurrentUserVerified) {
        newPost.user = { ...newPost.user, verified: isCurrentUserVerified };
      }

      setPosts((prev) => [newPost, ...prev]);
      setFeedOffset((prev) => prev + 1);
      setLikesByPostId((prev) => ({
        ...prev,
        [newPost.id]: { count: 0, liked: false, likeId: undefined }
      }));
      setCommentCountsByPostId((prev) => ({
        ...prev,
        [newPost.id]: 0
      }));
      setRepostCountsByPostId((prev) => ({
        ...prev,
        [newPost.id]: 0
      }));
      setSelectedCategorySlug(sanitizedPayload.categorySlug);
      setCurrentView('feed'); // Go back to feed after posting

      if (mediaToUpload.length > 0) {
        try {
          const uploadResult = await uploadPostMedia({
            userId: currentUserId,
            username: currentUsername,
            postId: newPost.id,
            media: mediaToUpload
          });
          const uploadedMedia = uploadResult?.media || [];
          if (uploadedMedia.length > 0) {
            setPosts((prev) =>
              prev.map((post) => (post.id === newPost.id ? { ...post, media: uploadedMedia } : post))
            );
            setProfileLoadedPosts((prev) =>
              prev.map((post) => (post.id === newPost.id ? { ...post, media: uploadedMedia } : post))
            );
          }
        } catch (error) {
          console.warn('[MEDIA] Upload failed:', error);
        }
      }
    } catch (error) {
      setPostsError(error instanceof Error ? error.message : t('errorCreatePost'));
    } finally {
      postingRef.current = false;
      setIsPosting(false);
      setShowProgressBar(false); // Progress bar'ı gizle
    }
  };

  const handleCreateComment = async (postId: string, text: string) => {
    if (!authUser) {
      setCommentsError(t('errorLoginRequiredComment'));
      return;
    }

    if (!currentUserId) {
      setCommentsError(t('errorMissingUserIdComment'));
      return;
    }

    if (!postId.trim()) {
      setCommentsError(t('errorMissingPostIdComment'));
      return;
    }

    if (!isCommentsConfigured()) {
      setCommentsError(t('errorMissingCommentsConfig'));
      return;
    }

    const content = sanitizeCommentText(text);
    if (!content) {
      return;
    }

    setCommentsError(null);
    setCommentPendingIds((prev) => ({ ...prev, [postId]: true }));

    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    const now = new Date().toISOString();
    const tempComment: Comment = {
      id: tempId,
      postId,
      userId: currentUserId,
      username: currentUsername || '',
      text: content,
      createdAt: now,
      likesCount: 0,
      isLiked: false,
      user: authUser
        ? {
          name: authUser.full_name || authUser.username || t('userAnonymous'),
          handle: `@${authUser.username || 'user'}`,
          avatarUrl: authUser.avatar_url,
          verified: currentUserId ? verifiedUserIdsRef.current.has(currentUserId) : false
        }
        : { name: 'User', handle: '@user', avatarUrl: undefined, verified: false }
    };

    setCommentsByPostId((prev) => {
      const list = prev[postId] ? [...prev[postId]] : [];
      list.push(tempComment);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return { ...prev, [postId]: list };
    });
    loadedCommentsRef.current.add(postId);
    setCommentCountsByPostId((prev) => ({
      ...prev,
      [postId]: (prev[postId] ?? 0) + 1
    }));

    try {
      const record = await createComment({
        postId,
        userId: currentUserId,
        username: currentUsername,
        text: content
      });

      const mapped = mapCommentRecord(record, t('userAnonymous'), verifiedUserIds);
      setCommentsByPostId((prev) => {
        const list = prev[postId] ? [...prev[postId]] : [];
        const index = list.findIndex(c => c.id === tempId);
        if (index !== -1) {
          list[index] = mapped;
        } else {
          list.push(mapped);
        }
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return { ...prev, [postId]: list };
      });
    } catch (error) {
      // Revert optimistic
      setCommentsByPostId((prev) => {
        const list = prev[postId] ? prev[postId].filter(c => c.id !== tempId) : [];
        return { ...prev, [postId]: list };
      });
      setCommentCountsByPostId((prev) => ({
        ...prev,
        [postId]: Math.max(0, (prev[postId] ?? 1) - 1)
      }));
      setCommentsError(error instanceof Error ? error.message : t('errorCreateComment'));
    } finally {
      setCommentPendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
    }
  };

  // Comment like toggle handler
  const handleToggleCommentLike = async (commentId: string) => {
    if (!authUser || !currentUserId) {
      return;
    }

    const currentState = commentLikesState[commentId] || { count: 0, liked: false };

    // 1. Optimistic Update
    const isLiking = !currentState.liked;
    const optimisticCount = isLiking ? currentState.count + 1 : Math.max(0, currentState.count - 1);

    setCommentLikesState((prev) => ({
      ...prev,
      [commentId]: {
        count: optimisticCount,
        liked: isLiking,
        likeId: currentState.likeId // Keep ID if we have it, or undefined if liking (will be filled later)
      }
    }));

    setCommentLikePendingIds((prev) => ({ ...prev, [commentId]: true }));

    try {
      if (currentState.liked && currentState.likeId) {
        // Unlike
        await deleteCommentLike(currentState.likeId);
        // State already updated optimistically, just update the ID to undefined
        setCommentLikesState((prev) => ({
          ...prev,
          [commentId]: { ...prev[commentId], likeId: undefined }
        }));
      } else {
        // Like
        const record = await createCommentLike({
          commentId,
          userId: currentUserId,
          username: currentUsername
        });
        // Try all typical NocoDB ID fields
        const newLikeId = String(record.Id || (record as any).id || record.or || '');

        // Update with the real ID
        if (newLikeId) {
          setCommentLikesState((prev) => ({
            ...prev,
            [commentId]: { ...prev[commentId], likeId: newLikeId }
          }));
        } else {
          // If we failed to get an ID but satisfied 200 OK, we are in a weird state.
          // We can't unlike it later without ID.
          console.warn('Created comment like but got no ID', record);
        }
      }
    } catch (error) {
      console.error('Comment like error:', error);
      // Revert on error
      setCommentLikesState((prev) => ({
        ...prev,
        [commentId]: currentState
      }));
    } finally {
      setCommentLikePendingIds((prev) => {
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
    }
  };

  // Comment reply handler
  const handleAddCommentReply = async (parentCommentId: string, text: string) => {
    if (!authUser || !currentUserId) {
      return;
    }

    const content = sanitizeCommentText(text);
    if (!content) {
      return;
    }

    // Find the post ID for this comment
    let postId = '';
    Object.entries(commentsByPostId).forEach(([pId, comments]: [string, Comment[]]) => {
      if (comments.some((c) => c.id === parentCommentId)) {
        postId = pId;
      }
    });

    if (!postId) {
      console.error('Could not find post for comment:', parentCommentId);
      return;
    }

    setCommentReplyPendingIds((prev) => ({ ...prev, [parentCommentId]: true }));

    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    const tempReply: CommentReply = {
      id: tempId,
      parentCommentId,
      postId,
      userId: currentUserId,
      username: currentUsername,
      user: {
        name: authUser.full_name || authUser.username || t('userAnonymous'),
        handle: `@${authUser.username || 'user'}`,
        avatarUrl: undefined,
        verified: verifiedUserIds.has(currentUserId)
      },
      text: content,
      createdAt: new Date().toISOString()
    };

    setCommentRepliesState((prev) => {
      const list = prev[parentCommentId] ? [...prev[parentCommentId]] : [];
      list.push(tempReply);
      return { ...prev, [parentCommentId]: list };
    });

    try {
      const record = await createCommentReply({
        parentCommentId,
        postId,
        userId: currentUserId,
        username: currentUsername,
        text: content
      });

      const realId = String(record.Id || (record as any).id || record.or || '');
      const realCreatedAt = record.created_or || record.updated_or || new Date().toISOString();

      // Replace temp reply with real one
      setCommentRepliesState((prev) => {
        const list = prev[parentCommentId] ? [...prev[parentCommentId]] : [];
        const index = list.findIndex(r => r.id === tempId);
        if (index !== -1) {
          const newList = [...list];
          newList[index] = { ...tempReply, id: realId, createdAt: realCreatedAt };
          return { ...prev, [parentCommentId]: newList };
        }
        return prev;
      });
    } catch (error) {
      console.error('Comment reply error:', error);
      // Revert optimistic update
      setCommentRepliesState((prev) => {
        const list = prev[parentCommentId] ? [...prev[parentCommentId]] : [];
        return { ...prev, [parentCommentId]: list.filter(r => r.id !== tempId) };
      });
    } finally {
      setCommentReplyPendingIds((prev) => {
        const next = { ...prev };
        delete next[parentCommentId];
        return next;
      });
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!authUser) {
      setLikesError(t('errorLoginRequiredLike'));
      return;
    }

    if (!isLikesConfigured()) {
      setLikesError(t('errorMissingLikesConfig'));
      return;
    }

    if (!currentUserId) {
      setLikesError(t('errorMissingUserIdLike'));
      return;
    }

    if (!postId) {
      return;
    }

    if (likePendingIds[postId]) {
      return;
    }

    setLikesError(null);
    setLikePendingIds((prev) => ({ ...prev, [postId]: true }));

    const currentState = likesByPostId[postId] || { count: 0, liked: false };

    // OPTIMISTIC UPDATE: Update UI instantly before API call
    if (currentState.liked) {
      // Optimistically remove the like
      setLikesByPostId((prev) => ({
        ...prev,
        [postId]: {
          count: Math.max(0, currentState.count - 1),
          liked: false,
          likeId: undefined
        }
      }));
    } else {
      // Optimistically add the like
      setLikesByPostId((prev) => ({
        ...prev,
        [postId]: {
          count: currentState.count + 1,
          liked: true,
          likeId: currentState.likeId
        }
      }));
    }

    try {
      if (currentState.liked) {
        if (!currentState.likeId) {
          // Revert and reload if no likeId
          setLikesByPostId((prev) => ({
            ...prev,
            [postId]: currentState
          }));
          await refreshLikeStateForPost(postId);
          return;
        }

        await deleteLike(currentState.likeId);
      } else {
        const record = await createLike({
          postId,
          userId: currentUserId,
          username: currentUsername,
          likedAt: new Date()
        });
        // Update with actual likeId from server
        setLikesByPostId((prev) => ({
          ...prev,
          [postId]: {
            count: currentState.count + 1,
            liked: true,
            likeId: record.Id ?? record.or
          }
        }));
      }
    } catch (error) {
      // REVERT: On error, restore previous state
      setLikesByPostId((prev) => ({
        ...prev,
        [postId]: currentState
      }));
      setLikesError(error instanceof Error ? error.message : t('errorUpdateLike'));
    } finally {
      setLikePendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
    }
  };

  const handleRepost = async (postId: string) => {
    if (!authUser) {
      setRepostError(t('errorLoginRequiredPost'));
      return;
    }

    if (!isRepostsConfigured()) {
      setRepostError('Repost data is unavailable.');
      return;
    }

    if (!currentUserId) {
      setRepostError(t('errorMissingUserIdPost'));
      return;
    }

    if (!postId) {
      return;
    }

    // if (repostPendingIds[postId]) {
    //   return;
    // }

    setRepostError(null);
    setRepostPendingIds((prev) => ({ ...prev, [postId]: true }));

    let historySnapshot = repostHistory;
    if (!repostsLoaded) {
      const loadedHistory = await loadReposts(true);
      if (Array.isArray(loadedHistory)) {
        historySnapshot = loadedHistory;
      }
    }

    const hasReposted = historySnapshot.some((record) => record.postId === postId);
    const shouldIncrementCount = !hasReposted;

    if (hasReposted) {
      const previousHistory = repostHistory;
      const previousCount = repostCountsByPostId[postId] ?? 0;

      setRepostHistory((prev) =>
        prev.filter((record) => !(record.postId === postId && record.reposterId === currentUserId))
      );
      setRepostCountsByPostId((prev) => ({
        ...prev,
        [postId]: Math.max(0, (prev[postId] ?? 1) - 1)
      }));

      try {
        const result = await deleteRepostHighlights({
          postId,
          reposterId: currentUserId
        });
        if (!result.ok) {
          throw new Error('Repost could not be removed.');
        }
      } catch (error) {
        setRepostHistory(previousHistory);
        setRepostCountsByPostId((prev) => ({
          ...prev,
          [postId]: previousCount
        }));
        setRepostError(error instanceof Error ? error.message : 'Unable to remove repost.');
      } finally {
        setRepostPendingIds((prev) => {
          const next = { ...prev };
          delete next[postId];
          return next;
        });
      }
      return;
    }

    try {
      const optimisticId = `optimistic:${postId}:${Date.now()}`;
      const nowIso = new Date().toISOString();
      const highlightDay = todayKey || getDayKey(nowIso);
      const optimisticRecord: RepostHighlight = {
        id: optimisticId,
        postId,
        reposterId: currentUserId,
        reposterUsername: currentUsername,
        targetUserId: '',
        highlightDay,
        createdAt: nowIso
      };

      setRepostHistory((prev) => [optimisticRecord, ...prev]);
      if (shouldIncrementCount) {
        setRepostCountsByPostId((prev) => ({
          ...prev,
          [postId]: (prev[postId] ?? 0) + 1
        }));
      }

      const result = await requestRepost({
        postId,
        reposterId: currentUserId,
        reposterUsername: currentUsername
      });
      if (!result.ok) {
        throw new Error('Repost could not be saved.');
      }
      if (Array.isArray(result.created) && result.created.length > 0) {
        setRepostHistory((prev) => {
          const withoutOptimistic = prev.filter((record) => !record.id.startsWith(`optimistic:${postId}:`));
          const merged = [...result.created, ...withoutOptimistic];
          const seen = new Set<string>();
          return merged.filter((record) => {
            if (seen.has(record.id)) {
              return false;
            }
            seen.add(record.id);
            return true;
          });
        });
      }
    } catch (error) {
      setRepostHistory((prev) => prev.filter((record) => !record.id.startsWith(`optimistic:${postId}:`)));
      if (shouldIncrementCount) {
        setRepostCountsByPostId((prev) => ({
          ...prev,
          [postId]: Math.max(0, (prev[postId] ?? 1) - 1)
        }));
      }
      setRepostError(error instanceof Error ? error.message : 'Unable to repost.');
    } finally {
      setRepostPendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
    }
  };

  const handleToggleFollow = async (profile: ProfileResult) => {
    if (!authUser) {
      setFollowsError(t('errorLoginRequiredAccount'));
      return;
    }

    if (!isFollowsConfigured()) {
      setFollowsError('Follow data is unavailable.');
      return;
    }

    if (!currentUserId) {
      setFollowsError(t('errorMissingUserIdAccount'));
      return;
    }

    const profileUserId = profile.userId ? profile.userId.trim() : '';
    const profileName = buildProfileFollowName(profile);
    const normalizedProfileName = normalizeFollowName(profileName);
    if (!profileUserId && !normalizedProfileName) {
      return;
    }

    if (profileUserId && profileUserId === currentUserId) {
      return;
    }

    if (!profileUserId && normalizedProfileName === normalizedCurrentDisplayName) {
      return;
    }

    const followKey = getFollowKey(profile);
    if (followPendingIds[followKey]) {
      return;
    }

    setFollowsError(null);
    setFollowPendingIds((prev) => ({ ...prev, [followKey]: true }));

    const existing = getFollowRecordForProfile(profile);
    try {
      if (existing) {
        const recordId = existing.Id ?? existing.or;
        if (!recordId) {
          await loadFollows(true);
          return;
        }

        await deleteFollow(recordId);
        setFollowRecords((prev) =>
          prev.filter((record) => {
            const followId = record.Id ?? record.or;
            return String(followId) !== String(recordId);
          })
        );
      } else {
        const followingId = profileUserId || profile.id;
        const followingUsername = profileName;
        const record = await createFollow({
          followerId: currentUserId,
          followerUsername: currentUsername,
          followingId,
          followingUsername
        });
        const recordId = record.Id ?? record.or;
        setFollowRecords((prev) => {
          if (recordId && prev.some((item) => String(item.Id ?? item.or) === String(recordId))) {
            return prev;
          }
          return [record, ...prev];
        });
      }
    } catch (error) {
      setFollowsError(error instanceof Error ? error.message : 'Unable to update follow.');
    } finally {
      setFollowPendingIds((prev) => {
        const next = { ...prev };
        delete next[followKey];
        return next;
      });
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!authUser) {
      setPostsError(t('errorLoginRequiredPost'));
      return;
    }

    if (!currentUserId) {
      setPostsError(t('errorMissingUserIdPost'));
      return;
    }

    if (!postId.trim()) {
      setPostsError(t('errorDeletePost'));
      return;
    }

    if (!isPostsConfigured()) {
      setPostsError(t('errorMissingPostsConfig'));
      return;
    }

    if (deletePendingIds[postId]) {
      return;
    }

    setPostsError(null);
    setDeletePendingIds((prev) => ({ ...prev, [postId]: true }));

    try {
      await deletePost({ postId, userId: currentUserId });
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setProfileLoadedPosts((prev) => prev.filter((post) => post.id !== postId));
      setCommentsByPostId((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setCommentCountsByPostId((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setLikesByPostId((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setRepostCountsByPostId((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setCommentPendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setLikePendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
    } catch (error) {
      setPostsError(error instanceof Error ? error.message : t('errorDeletePost'));
    } finally {
      setDeletePendingIds((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
    }
  };

  const handleShare = async (postId: string) => {
    const baseUrl = window.location.origin;
    const postUrl = `${baseUrl}/post/${postId}`;

    // Try Web Share API first (mobile-friendly)
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('sharePostTitle') || 'Check out this post',
          url: postUrl
        });
        return;
      } catch (error) {
        // User cancelled or share failed, fall back to clipboard
        if ((error as Error).name === 'AbortError') {
          return; // User cancelled, don't show error
        }
      }
    }

    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(postUrl);
      // Show a brief success message (using existing error state temporarily)
      const originalError = postsError;
      setPostsError(t('shareLinkCopied') || 'Link copied to clipboard!');
      setTimeout(() => {
        setPostsError(originalError);
      }, 2000);
    } catch (error) {
      setPostsError(t('shareError') || 'Unable to share post');
    }
  };

  const handleLogin = (user: NocoUser) => {
    const safeUser = { ...user };
    delete safeUser.password_hash;
    setIsAuthenticated(true);
    setAuthUser(safeUser);
    writeStoredUser(safeUser);
    setSelectedProfile(null);
    setChatTargetProfile(null);
    setProfileTab('posts');
    setCurrentView('feed');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthUser(null);
    setSocialLinks({ ...EMPTY_SOCIAL_LINKS });
    setIsLoadingSocialLinks(false);
    setSelectedProfile(null);
    setChatTargetProfile(null);
    setSelectedProfileLinks({ ...EMPTY_SOCIAL_LINKS });
    setIsLoadingSelectedProfileLinks(false);
    setFollowRecords([]);
    setFollowPendingIds({});
    setIsLoadingFollows(false);
    writeStoredUser(null);
    setCurrentView('login');
  };



  const handleProfileToggle = () => {
    setSelectedProfile(null);
    setProfileTab('posts');
    navigate(currentView === 'profile' ? '/' : '/profile');
  };

  const handleSelectProfile = (profile: ProfileResult) => {
    setSelectedProfile(profile);
    setProfileTab('posts');

    const isSelf = profile.userId && authUser && String(profile.userId) === String(authUser.Id || authUser.or);
    if (!isSelf) {
      setIsLoadingPrivacy(true);
    }

    setCurrentView('profile');
  };

  const handleStartChat = (profile: ProfileResult) => {
    setChatTargetProfile(profile);
    setCurrentView('chats');
  };

  const handleClearChatTarget = () => {
    setChatTargetProfile(null);
  };

  const handleProfileMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isProfileMenuOpen) {
      setIsProfileMenuOpen(false);
      setMenuPosition(null);
    } else if (profileMenuRef.current) {
      const rect = profileMenuRef.current.getBoundingClientRect();
      const MENU_WIDTH = 192; // w-48 = 12rem = 192px
      // Align right edge of menu with right edge of trigger, but ensure it doesn't go off-screen
      let left = rect.right - MENU_WIDTH;
      // If sidebar is collapsed/small (mobile/tablet), align left instead? 
      // Actually, if rect.right - 192 < 0, we force left.
      if (left < 10) left = rect.left;

      setMenuPosition({
        bottom: window.innerHeight - rect.top + 8, // 8px gap above the button
        left: left
      });
      setIsProfileMenuOpen(true);
    }
  };

  const handleProfileMenuAction = (action: 'profile' | 'settings' | 'logout') => {
    setIsProfileMenuOpen(false);
    setMenuPosition(null);
    if (action === 'logout') {
      handleLogout();
    } else if (action === 'profile') {
      handleSelectProfile(activeProfile!);
    } else if (action === 'settings') {
      setCurrentView('settings');
    }
  };

  const handleSocialTileClick = (href: string) => {
    if (typeof window !== 'undefined') {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  const handleUpdateAccount = async (payload: { username: string; email: string; password: string }) => {
    if (!authUser) {
      throw new Error(t('errorLoginRequiredAccount'));
    }

    if (!currentUserId) {
      throw new Error(t('errorMissingUserIdAccount'));
    }

    const safeUsername = sanitizeUsername(payload.username);
    const safeEmail = sanitizeEmail(payload.email);
    const safePassword = sanitizePassword(payload.password);
    if (!safeUsername || !safeEmail || !safePassword) {
      throw new Error(t('settingsSecurityRequired'));
    }

    const result = await updateAccount({
      userId: currentUserId,
      username: safeUsername,
      email: safeEmail,
      password: safePassword
    });

    if (!result.ok) {
      const errorMsg = 'error' in result ? result.error : t('errorUpdateAccount');
      throw new Error(errorMsg);
    }

    const updatedUser = {
      ...authUser,
      ...result.user,
      username: safeUsername,
      email: safeEmail
    };
    const safeUser = { ...updatedUser };
    delete safeUser.password_hash;
    setAuthUser(safeUser);
    writeStoredUser(safeUser);
  };

  const handleSaveSocialLinks = async (payload: SocialLinks) => {
    if (!authUser) {
      throw new Error(t('errorLoginRequiredSocial'));
    }

    if (!currentUserId) {
      throw new Error(t('errorMissingUserIdSocial'));
    }

    if (!isSocialConfigured()) {
      throw new Error(t('errorMissingSocialConfig'));
    }

    const sanitized = {
      instagramUrl: sanitizeSocialUrl(payload.instagramUrl),
      telegramUrl: sanitizeSocialUrl(payload.telegramUrl),
      whatsappUrl: sanitizeSocialUrl(payload.whatsappUrl),
      tiktokUrl: sanitizeSocialUrl(payload.tiktokUrl)
    };

    try {
      const record = await upsertSocialLinks({
        userId: currentUserId,
        username: currentUsername,
        ...sanitized
      });
      setSocialLinks(mapSocialRecord(record));
    } catch (error) {
      throw new Error(t('errorSaveSocialLinks'));
    }
  };

  // Auth Layout Logic
  if (!isAuthenticated && currentView === 'rules') {
    return <RulesPage onBack={() => setCurrentView(authReturnView)} content={rulesContent} t={t} locale={locale} onLocaleChange={setLocale} />;
  }

  if (
    !isAuthenticated
    && (
      currentView === 'login'
      || currentView === 'register'
      || currentView === 'complete-profile'
      || currentView === 'forgot-password'
    )
  ) {
    if (currentView === 'login') {
      return (
        <LoginPage
          onSwitch={() => {
            setAuthReturnView('register');
            setCurrentView('register');
          }}
          onLogin={(user) => {
            writeStoredUser(user);
            setAuthUser(user);
            setIsAuthenticated(true);
            setCurrentView('feed');
          }}
          onOpenRules={() => {
            setAuthReturnView('login');
            setCurrentView('rules');
          }}
          onForgotPassword={() => {
            setAuthReturnView('login');
            setCurrentView('forgot-password');
          }}
          t={t}
        />
      );
    }

    if (currentView === 'register') {
      return (
        <RegisterPage
          onSwitch={() => {
            setAuthReturnView('login');
            setCurrentView('login');
          }}
          onLogin={(user) => {
            writeStoredUser(user);
            setAuthUser(user);
            setIsAuthenticated(true);
            setCurrentView('feed');
          }}
          onRegisterIncomplete={(data) => {
            setIncompleteProfileData(data);
            setCurrentView('complete-profile');
          }}
          onOpenRules={() => {
            setAuthReturnView('register');
            setCurrentView('rules');
          }}
          t={t}
        />
      );
    }

    if (currentView === 'complete-profile' && incompleteProfileData) {
      return (
        <CompleteProfilePage
          email={incompleteProfileData.email}
          defaultFullName={incompleteProfileData.defaultFullName}
          locale={locale}
          t={t}
          onCancel={() => {
            setIncompleteProfileData(null);
            setCurrentView('login');
          }}
          onSubmit={async (username, fullName) => {
            try {
              const result = await registerUser({
                email: incompleteProfileData.email,
                username,
                fullName,
                password: incompleteProfileData.password || 'oauth-placeholder',
                provider: incompleteProfileData.authProvider
              });

              if (result.ok && result.user) {
                writeStoredUser(result.user);
                setAuthUser(result.user);
                setIsAuthenticated(true);
                setIncompleteProfileData(null);
                setCurrentView('feed');
              } else {
                const fail = result as { ok: false; error: string };
                throw new Error(fail.error || 'Registration failed.');
              }
            } catch (err: any) {
              // Re-throw to let the component handle display
              throw err;
            }
          }}
        />
      );
    }

    if (currentView === 'forgot-password') {
      return (
        <ForgotPasswordPage
          onBack={() => {
            setAuthReturnView('login');
            setCurrentView('login');
          }}
          t={t}
        />
      );
    }
  }

  return (
    <>
      {/* Guest Registration Banner for Rules Page */}
      {currentView === 'rules' && !isAuthenticated && (
        <div className="guest-registration-banner">
          <span className="banner-text">{t('guestBannerText')}</span>
          <button onClick={() => setCurrentView('register')} className="banner-button">
            {t('guestBannerRegister')}
          </button>
        </div>
      )}
      <div className={`layout-container ${!isAuthenticated ? 'has-guest-banner' : ''} ${currentView === 'chats' ? 'layout-chat' : ''}`}>
        {/* LEFT SIDEBAR (Desktop) */}
        <header className="hidden lg:block">
          <div className="dock-shell">

            {/* Logo */}
            <div className="flex items-center justify-center mb-2">
              <button
                onClick={() => setCurrentView('feed')}
                className="logo-orbit"
              >
                <img src="/logo.png" alt="Oroya" className="w-7 h-7 object-contain" />
              </button>
            </div>

            {/* Navigation Items */}
            <nav className="flex flex-col gap-1 w-full flex-1">
              <NavItem
                active={currentView === 'feed'}
                onClick={() => setCurrentView('feed')}
                icon={Home}
                label={t('navFeed')}
              />
              <NavItem
                active={currentView === 'explore'}
                onClick={() => setCurrentView('explore')}
                icon={Compass}
                label={t('navExplore')}
              />
              <NavItem
                active={currentView === 'notifications'}
                onClick={() => isAuthenticated ? setCurrentView('notifications') : setCurrentView('login')}
                icon={Bell}
                label={t('navAlerts')}
                badge={isAuthenticated && notifications.some(n => !n.read)}
              />
              <NavItem
                active={currentView === 'subscription'}
                onClick={() => setCurrentView('subscription')}
                icon={Star}
                label={t('navPremium')}
              />
              <NavItem
                active={currentView === 'chats'}
                onClick={() => isAuthenticated ? setCurrentView('chats') : setCurrentView('login')}
                icon={MessageCircle}
                label={t('navChats')}
              />
              <NavItem
                active={currentView === 'profile'}
                onClick={handleProfileToggle}
                icon={User}
                label={t('navProfile')}
                customIcon={<AvatarBadge letters={avatarLetters} size="sm" />}
              />
              <NavItem
                active={currentView === 'settings'}
                onClick={() => setCurrentView('settings')}
                icon={Settings}
                label={t('profileSettingsButton')}
              />
            </nav>

            {/* Compose Button */}
            <div className="mt-4 w-full px-2">
              <button
                onClick={() => isAuthenticated ? setCurrentView('create-post') : setCurrentView('register')}
                className="w-full flex items-center justify-center transition-all active:scale-95"
                style={{ backgroundColor: '#0f1419', color: 'white', borderRadius: '9999px', padding: '14px 0', fontSize: '17px', fontWeight: '800' }}
              >
                <span>{t('navWritePost')}</span>
              </button>
            </div>

            {/* User Profile Capsule */}
            {activeProfile && (
              <div
                className="dock-profile hidden xl:flex mt-auto mb-4 hover:bg-gray-100 rounded-full px-3 py-2 transition-all cursor-pointer items-center gap-3"
                onClick={handleProfileToggle}
              >
                <div className="relative">
                  <AvatarBadge letters={avatarLetters} size="md" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col items-start">
                  <span className="font-bold text-[15px] truncate text-[#0f1419]">{activeProfile.displayName}</span>
                  <span className="text-[var(--text-secondary)] text-[15px] truncate">@{profileHandle.replace('@', '')}</span>
                </div>
                <div className="relative" ref={profileMenuRef}>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleProfileMenuToggle(e); }}
                    className="p-1.5 rounded-full hover:bg-gray-100 transition-colors focus:outline-none"
                  >
                    <MoreHorizontal size={18} className="text-[#0f1419]" />
                  </button>
                  {isProfileMenuOpen && menuPosition && createPortal(
                    <div
                      className="fixed w-[300px] bg-white border border-[var(--border-color)] rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.08)] overflow-hidden p-2 z-[9999] animate-[fadeIn_0.1s_ease-out]"
                      style={{ bottom: menuPosition.bottom + 12, left: menuPosition.left }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); handleProfileMenuAction('profile'); }}
                        className="w-full text-left px-4 py-3.5 hover:bg-gray-50 rounded-xl transition-all flex items-center gap-4 group focus:outline-none"
                      >
                        <User size={20} className="text-[#0f1419] opacity-80" />
                        <span className="font-bold text-[16px] text-[#0f1419]">Profile</span>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleProfileMenuAction('settings'); }}
                        className="w-full text-left px-4 py-3.5 hover:bg-gray-50 rounded-xl transition-all flex items-center gap-4 group focus:outline-none"
                      >
                        <Settings size={20} className="text-[#0f1419] opacity-80" />
                        <span className="font-bold text-[16px] text-[#0f1419]">Settings</span>
                      </button>
                      <div className="h-px bg-gray-100 my-2 mx-1" />
                      <button
                        onClick={(e) => { e.stopPropagation(); handleProfileMenuAction('logout'); }}
                        className="w-full text-left px-4 py-3.5 hover:bg-gray-50 rounded-xl transition-all flex items-center gap-4 focus:outline-none"
                      >
                        {/* Custom Simple Logout Icon - No background */}
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#0f1419]">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span className="font-bold text-[16px] text-[#0f1419]">Logout</span>
                      </button>
                    </div>,
                    document.body
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* MAIN CONTENT (Feed) */}
        <main
          className={`w-full ${currentView === 'chats' ? 'px-0 max-w-none' : 'px-3 md:px-0'} ${currentView === 'settings'
            ? 'max-w-4xl'
            : currentView === 'subscription'
              ? 'max-w-5xl'
              : 'max-w-none'
            } min-h-screen ${currentView === 'chats' ? 'pb-0' : 'pb-24 md:pb-10'} transition-[max-width]`}
        >

          {/* Mobile Header */}
          <div className="md:hidden sticky top-3 z-50 mx-3 app-nav flex items-center justify-between px-4 py-3">
            <button className="w-9 h-9 rounded-full overflow-hidden" onClick={handleProfileToggle}>
              <AvatarBadge letters={avatarLetters} size="sm" />
            </button>
            <img src="/logo.png" alt="Oroya" className="h-7 w-auto object-contain" />
            <button
              onClick={() => setCurrentView('settings')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors"
            >
              <Settings size={18} />
            </button>
          </div>

          {/* Content Router */}
          {currentView === 'feed' && (
            <FeedPage
              t={t}
              locale={locale} // Pass locale for ad translation
              key={feedAutoLoadEnabled ? 'feed-autoload' : 'feed-manual'}
              posts={posts}
              isAuthenticated={isAuthenticated}
              authUser={authUser}
              avatarLetters={avatarLetters}
              postCategories={postCategories}
              defaultPostCategorySlug={defaultPostCategorySlug}
              verifiedUserIds={verifiedUserIds}
              followRecords={followRecords}
              currentUserId={currentUserId}
              currentUsername={currentUsername}
            />
          )}

          {currentView === 'explore' && (
            <ExplorePage
              t={t}
              locale={locale}
              posts={exploreVisiblePosts}
              likesByPostId={likesByPostId}
              commentCountsByPostId={commentCountsByPostId}
              repostCountsByPostId={repostCountsByPostId}
              repostedEverPostIds={repostedEverPostIds}
              likePendingIds={likePendingIds}
              onToggleLike={handleToggleLike}
              onRepost={handleRepost}
              onDeletePost={handleDeletePost}
              onPostClick={handlePostClick}
              onShare={handleShare}
              relativeNow={relativeNow}
              onOpenSearch={() => setCurrentView('search')}
            />
          )}

          {currentView === 'notifications' && (
            <NotificationsPage
              t={t}
              notifications={notifications}
            />
          )}

          {currentView === 'chats' && (
            <ChatPage
              locale={locale}
              t={t}
              currentUserId={currentUserId}
              currentUsername={currentUsername}
              pendingProfile={chatTargetProfile}
              onClearPendingProfile={handleClearChatTarget}
              onOpenGlobalSearch={() => setCurrentView('search')}
            />
          )}

          {currentView === 'profile' && (
            <ProfilePage
              t={t}
              locale={locale}
              profileHeading={profileHeading}
              profileHandle={profileHandle}
              profileFollowingCount={profileFollowingCount}
              profileFollowersCount={profileFollowersCount}
              profileSocialItems={profileSocialItems}
              profileAvatarLetters={profileAvatarLetters}
              isOwnProfile={isOwnProfile}
              isProfileVerified={isActiveProfileVerified}
              subscriptionInfo={premiumSubscriptionInfo}
              selectedProfile={selectedProfile}
              selectedProfileFollowRecord={selectedProfileFollowRecord}
              selectedProfileFollowPending={selectedProfileFollowPending}
              onToggleFollow={handleToggleFollow}
              onStartChat={handleStartChat}
              onOpenSettings={() => setCurrentView('settings')}
              onOpenPrivacySettings={() => setCurrentView('profile-settings')}
              onBack={() => setCurrentView('feed')}
              profileTab={profileTab}
              onTabChange={setProfileTab}
              selectedProfileIsPrivate={selectedProfileIsPrivate}
              viewerIsFollowing={viewerIsFollowing}
              isLoadingPrivacy={isLoadingPrivacy}
              posts={profileDisplayedPosts}
              likesByPostId={likesByPostId}
              commentCountsByPostId={commentCountsByPostId}
              repostCountsByPostId={repostCountsByPostId}
              repostedEverPostIds={repostedEverPostIds}
              commentPendingIds={commentPendingIds}
              commentLikePendingIds={commentLikePendingIds}
              commentReplyPendingIds={commentReplyPendingIds}
              likePendingIds={likePendingIds}
              deletePendingIds={deletePendingIds}
              onToggleLike={handleToggleLike}
              onRepost={handleRepost}
              onAddComment={handleCreateComment}
              onToggleCommentLike={handleToggleCommentLike}
              onAddCommentReply={handleAddCommentReply}
              onLoadReplies={handleLoadReplies}
              onDeletePost={handleDeletePost}
              isPostOwned={isPostOwned}
              relativeNow={relativeNow}
              onPostClick={handlePostClick}
              onShare={handleShare}
            />
          )}

          {currentView === 'search' && (
            <SearchPage
              locale={locale}
              t={t}
              onSelectProfile={handleSelectProfile}
              onToggleFollow={handleToggleFollow}
              getFollowRecord={getFollowRecordForProfile}
              followPendingIds={followPendingIds}
              verifiedUserIds={verifiedUserIds}
              currentUserId={currentUserId}
              currentUsername={currentUsername}
            />
          )}

          {currentView === 'create-post' && (
            <CreatePostPage
              t={t}
              postCategories={postCategories}
              onPost={handleCreatePost}
              isSubmitting={isPosting}
              onCancel={() => setCurrentView('feed')}
              contentLimit={postContentLimit}
              defaultCategorySlug={defaultPostCategorySlug}
              onCategoryChange={setSelectedCategorySlug}
            />
          )}

          {currentView === 'settings' && (
            <SettingsPage
              authUser={authUser}
              avatarLetters={avatarLetters}
              theme={theme}
              onThemeChange={setTheme}
              locale={locale}
              onLocaleChange={setLocale}
              onBack={() => setCurrentView('profile')}
              t={t}
              socialLinks={socialLinks}
              onSaveSocialLinks={handleSaveSocialLinks}
              onUpdateAccount={handleUpdateAccount}
              isSocialLinksLoading={isLoadingSocialLinks}
              onLogout={() => {
                setAuthUser(null);
                setSocialLinks({ ...EMPTY_SOCIAL_LINKS });
                setSelectedProfile(null);
                writeStoredUser(null);
                setIsAuthenticated(false);
                // Also clear firebase auth if using it
                import('./utils/firebase').then(({ auth }) => auth.signOut());
                setCurrentView('login');
              }}
            />
          )}

          {currentView === 'profile-settings' && (
            <ProfileSettingsPage
              authUser={authUser}
              isPremiumUser={isCurrentUserPremium}
              onBack={() => setCurrentView('profile')}
              onNameChanged={(updatedUser) => {
                const oldUserId = authUser?.or || authUser?.Id;
                const newUsername = updatedUser.username || '';
                const newFullName = updatedUser.full_name || '';

                // Update auth user
                setAuthUser(updatedUser);
                writeStoredUser(updatedUser);

                // Update selected profile if it's the current user
                if (selectedProfile && String(selectedProfile.userId) === String(oldUserId)) {
                  setSelectedProfile(prev => prev ? ({
                    ...prev,
                    username: newUsername,
                    fullName: newFullName
                  }) : null);
                }

                // Update username in all cached posts
                if (oldUserId) {
                  setPosts(prev => prev.map(post => {
                    const isAuthor = post.userId === oldUserId || post.authorId === oldUserId;
                    if (isAuthor) {
                      return {
                        ...post,
                        username: newUsername,
                        authorName: newFullName,
                        user: {
                          ...post.user,
                          name: newFullName,
                          handle: `@${newUsername}`
                        }
                      };
                    }
                    return post;
                  }));

                  // Update profile posts
                  setProfileLoadedPosts(prev => prev.map(post => {
                    const isAuthor = post.userId === oldUserId || post.authorId === oldUserId;
                    if (isAuthor) {
                      return {
                        ...post,
                        username: newUsername,
                        authorName: newFullName,
                        user: {
                          ...post.user,
                          name: newFullName,
                          handle: `@${newUsername}`
                        }
                      };
                    }
                    return post;
                  }));

                  // Update comments
                  setCommentsByPostId(prev => {
                    const updated: Record<string, Comment[]> = {};
                    for (const [postId, comments] of Object.entries(prev) as [string, Comment[]][]) {
                      updated[postId] = comments.map(comment =>
                        comment.userId === oldUserId
                          ? {
                            ...comment,
                            username: newUsername,
                            user: {
                              ...comment.user,
                              name: newFullName,
                              handle: `@${newUsername}`
                            }
                          }
                          : comment
                      );
                    }
                    return updated;
                  });

                  // Update comment replies
                  setCommentRepliesState(prev => {
                    const updated: Record<string, CommentReply[]> = {};
                    for (const [parentId, replies] of Object.entries(prev) as [string, CommentReply[]][]) {
                      updated[parentId] = replies.map(reply =>
                        reply.userId === oldUserId
                          ? {
                            ...reply,
                            username: newUsername,
                            user: {
                              ...reply.user,
                              name: newFullName,
                              handle: `@${newUsername}`
                            }
                          }
                          : reply
                      );
                    }
                    return updated;
                  });
                }
              }}
              t={t}
            />
          )}

          {currentView === 'subscription' && (
            <SubscriptionPage
              t={t}
              locale={locale}
              authUser={authUser}
              onBack={() => navigate(-1)}
            />
          )}

          {currentView === 'post-details' && selectedPostId && (
            (() => {
              const post = postsById.get(selectedPostId);
              // If post not found in loaded posts, we might need to fetch it?
              // For now, if not found, show loading or error.
              if (!post) {
                // Fallback: If we don't have the post in memory (e.g. direct link), simpler app might redirect or show error.
                // Since we don't have a single-post fetcher hook set up in this view, 
                // let's show a basic "Post not found or loading..." or try to rely on listPosts loading.
                // Actually we call listPosts on mount. So if it's not there, it doesn't exist or listPosts failed.
                // But listPosts only fetches recent?
                // Let's just show an error/loading state.
                return (
                  <div className="p-8 text-center">
                    {failedPostLoadsRef.current.has(selectedPostId) ? (
                      <div className="text-red-500 font-bold">Post not found</div>
                    ) : (
                      <RefreshCw className="animate-spin mx-auto mb-2" />
                    )}
                  </div>
                );
              }
              return (
                <PostDetailPage
                  post={post}
                  onBack={() => navigate(-1)}
                  currentUserId={currentUserId}
                  likesByPostId={likesByPostId}
                  likePendingIds={likePendingIds}
                  onToggleLike={handleToggleLike}
                  onRepost={handleRepost}
                  repostPending={false}
                  isReposted={repostedEverPostIds.has(selectedPostId)}
                  repostCount={repostCountsByPostId[selectedPostId] ?? 0}
                  comments={getEnhancedComments(selectedPostId)}
                  commentCount={commentCountsByPostId[selectedPostId] ?? 0}
                  onAddComment={(postId, text) => handleCreateComment(postId, text)}
                  commentPending={Boolean(commentPendingIds[selectedPostId])}
                  onToggleCommentLike={handleToggleCommentLike}
                  onAddCommentReply={handleAddCommentReply}
                  commentLikePending={commentLikePendingIds}
                  commentReplyPending={commentReplyPendingIds}
                  canDelete={isPostOwned(post)}
                  deletePending={Boolean(deletePendingIds[selectedPostId])}
                  onDelete={() => handleDeletePost(selectedPostId)}
                  now={relativeNow}
                  locale={locale}
                  t={t}
                  onLoadReplies={handleLoadReplies}
                />
              );
            })()
          )}

        </main >

        {/* RIGHT SIDEBAR (Desktop) */}
        {
          currentView !== 'chats' && currentView !== 'settings' && currentView !== 'subscription' && (
            <aside className="hidden lg:flex flex-col gap-4 rail-shell pr-4">
              {/* Search Bar */}
              <div className="search-input-container">
                <div className="search-input-wrapper">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder={t('searchPlaceholder') || "Type a name, username, or keyword."}
                    className="search-input"
                    onFocus={() => setCurrentView('search')}
                  />
                </div>
              </div>

              {/* Pulse Board / Trends */}
              <div className="trend-board">
                <div className="trend-board-header">
                  {t('exploreTop') || "Most engaged"}
                </div>
                <div className="trend-list pb-2">
                  {trendingItems.map(item => (
                    <div
                      key={`${item.type}-${item.slug}`}
                      className="trend-item group"
                      onClick={() => {
                        if (item.type === 'category') {
                          handleCategorySelect(item.slug);
                        } else {
                          setFeedSearchQuery(item.slug);
                          setCurrentView('feed');
                        }
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="trend-item-meta">
                          Trending in Turkey
                        </div>
                        <button className="text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 p-1 hover:bg-blue-50 rounded-full transition-all">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                      <div className="trend-item-title">{item.label}</div>
                      <div className="trend-item-count">{item.count} posts</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs text-[var(--text-tertiary)] px-2 leading-5">
                <div className="flex flex-wrap gap-x-2">
                  <a href="#" className="hover:underline">Terms of Service</a>
                  <a href="#" className="hover:underline">Privacy Policy</a>
                  <a href="#" className="hover:underline">Cookie Policy</a>
                  <a href="#" className="hover:underline">Accessibility</a>
                  <a href="#" className="hover:underline">Ads info</a>
                  <span>2026 Oroya, Inc.</span>
                </div>
              </div>
            </aside>
          )
        }
        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-base)] border-t border-[var(--border-color)] flex justify-around items-center py-3 z-50 pb-[env(safe-area-inset-bottom)]">
          <NavItem active={currentView === 'feed'} onClick={() => setCurrentView('feed')} icon={Home} />
          <NavItem active={currentView === 'search'} onClick={() => setCurrentView('search')} icon={Search} />
          <NavItem active={currentView === 'notifications'} onClick={() => isAuthenticated ? setCurrentView('notifications') : setCurrentView('login')} icon={Bell} badge={isAuthenticated && notifications.some(n => !n.read)} />
          <NavItem active={currentView === 'subscription'} onClick={() => setCurrentView('subscription')} icon={Star} />
          {isAuthenticated ? (
            <NavItem active={currentView === 'chats'} onClick={() => setCurrentView('chats')} icon={MessageCircle} />
          ) : (
            <NavItem active={currentView === 'login'} onClick={() => setCurrentView('login')} icon={LogOut} />
          )}
        </nav>
      </div >
    </>
  );
};

// Use named export to prevent 'default' export resolution issues
export { App };
