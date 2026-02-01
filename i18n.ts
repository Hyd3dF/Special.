export type Locale = 'en' | 'tr' | 'ar';

export type TranslationKey =
  | 'actionsBack'
  | 'actionsRefresh'
  | 'authHeroTagline'
  | 'authWelcomeBack'
  | 'authSubtitle'
  | 'authUsernameOrEmailLabel'
  | 'authUsernameOrEmailPlaceholder'
  | 'authPasswordLabel'
  | 'authPasswordPlaceholder'
  | 'authLoginButton'
  | 'authLoggingIn'
  | 'authNewHere'
  | 'authCreateAccount'
  | 'authJoinClub'
  | 'authGetOroya'
  | 'authFullNameLabel'
  | 'authFullNamePlaceholder'
  | 'authUsernameLabel'
  | 'authUsernamePlaceholder'
  | 'authEmailLabel'
  | 'authEmailPlaceholder'
  | 'authRegisterButton'
  | 'authCreatingAccount'
  | 'authAlreadyHaveAccount'
  | 'authLogIn'
  | 'authRulesLink'
  | 'authMissingApiConfig'
  | 'authLoginMissingFields'
  | 'authRegisterMissingFields'
  | 'authForgotPasswordButton'
  | 'resetStepLabel'
  | 'resetVerifyTitle'
  | 'resetVerifySubtitle'
  | 'resetVerifyUsernameLabel'
  | 'resetVerifyUsernamePlaceholder'
  | 'resetVerifyEmailLabel'
  | 'resetVerifyEmailPlaceholder'
  | 'resetVerifyButton'
  | 'resetVerifyRequired'
  | 'resetVerifyNotFound'
  | 'resetVerifyError'
  | 'resetBackToLogin'
  | 'resetNewTitle'
  | 'resetNewSubtitle'
  | 'resetNewPasswordLabel'
  | 'resetNewPasswordPlaceholder'
  | 'resetNewConfirmLabel'
  | 'resetNewConfirmPlaceholder'
  | 'resetNewButton'
  | 'resetNewSuccess'
  | 'resetNewRequired'
  | 'resetNewMismatch'
  | 'resetNewMissingVerification'
  | 'resetNewError'
  | 'navFeed'
  | 'navAlerts'
  | 'navProfile'
  | 'navLogin'
  | 'navWritePost'
  | 'navExplore'
  | 'navPremium'
  | 'navSearch'
  | 'navChats'
  | 'searchTitle'
  | 'searchSubtitle'
  | 'searchLabel'
  | 'searchPlaceholder'
  | 'searchHint'
  | 'searchClear'
  | 'searchTabProfiles'
  | 'searchTabPosts'
  | 'searchStartTyping'
  | 'searchLoadingProfiles'
  | 'searchLoadingPosts'
  | 'searchEmptyProfiles'
  | 'searchEmptyPosts'
  | 'searchErrorProfiles'
  | 'searchErrorPosts'
  | 'searchLoadingMore'
  | 'chatsTitle'
  | 'chatsSubtitle'
  | 'chatsSearchToggle'
  | 'chatsListToggle'
  | 'chatsLoading'
  | 'chatsEmpty'
  | 'chatsSelectPrompt'
  | 'chatsNoMessages'
  | 'chatsMessagePlaceholder'
  | 'chatsSendButton'
  | 'categoriesTitle'
  | 'categoryGames'
  | 'categoryPopularGames'
  | 'categoryDiscussion'
  | 'categoryNews'
  | 'categoryAll'
  | 'categoryPopular'
  | 'categoryMusic'
  | 'categoryTechnology'
  | 'categorySoftwareCoding'
  | 'categoryArtificialIntelligence'
  | 'categoryBusinessCareer'
  | 'categoryEducation'
  | 'categorySports'
  | 'categoryFilmTv'
  | 'categorySocialMedia'
  | 'categoryEntrepreneurship'
  | 'categoryFinanceCrypto'
  | 'categoryArt'
  | 'categoryPhotography'
  | 'categoryTravel'
  | 'categoryLifestyle'
  | 'categoryEntertainment'
  | 'notificationsTitle'
  | 'notificationsLoading'
  | 'notificationsEmpty'
  | 'notificationsEnd'
  | 'profileTitle'
  | 'profileHandleFallback'
  | 'profileWelcomeBack'
  | 'profileSettingsButton'
  | 'profileSharedPosts'
  | 'profileLikedPosts'
  | 'profileActivityTitle'
  | 'profileSocialTitle'
  | 'profileEmptyShared'
  | 'profileEmptyLiked'
  | 'feedHeroLine1'
  | 'feedHeroLine2'
  | 'feedHeroTagline'
  | 'feedLoadingPosts'
  | 'feedLoadingComments'
  | 'feedLoadingLikes'
  | 'feedEmptyPosts'
  | 'feedEnd'
  | 'createPrompt'
  | 'createNewTransmission'
  | 'createNewPost'
  | 'createDescription'
  | 'createTitleLabel'
  | 'createTitlePlaceholder'
  | 'createTagLabel'
  | 'createTagPlaceholder'
  | 'createTagExample'
  | 'createCategoryLabel'
  | 'createCategoryPlaceholder'
  | 'createContentLabel'
  | 'createContentPlaceholder'
  | 'createCharLimitExceeded'
  | 'createPosting'
  | 'createPostIt'
  | 'exploreTitle'
  | 'exploreSubtitle'
  | 'exploreTop'
  | 'exploreNewest'
  | 'exploreEmpty'
  | 'postBrainsLabel'
  | 'postCommentsLabel'
  | 'postBrainIt'
  | 'postReply'
  | 'postChat'
  | 'postChatStream'
  | 'postNoThoughts'
  | 'postSaySomething'
  | 'postMenuLabel'
  | 'postDeleteAction'
  | 'postDeleteConfirm'
  | 'rulesTitle'
  | 'rulesContents'
  | 'rulesReadCarefully'
  | 'timeJustNow'
  | 'timeMinuteAgo'
  | 'timeMinutesAgo'
  | 'timeHourAgo'
  | 'timeHoursAgo'
  | 'timeDayAgo'
  | 'timeDaysAgo'
  | 'userAnonymous'
  | 'userAnonymousHandle'
  | 'userSomeone'
  | 'memberLabel'
  | 'profileRowEmpty'
  | 'postUntitled'
  | 'errorMissingPostsConfig'
  | 'errorLoadPosts'
  | 'errorMissingLikesConfig'
  | 'errorLoadLikes'
  | 'errorMissingCommentsConfig'
  | 'errorLoadComments'
  | 'errorMissingChatsConfig'
  | 'errorMissingUserIdChat'
  | 'errorLoadChats'
  | 'errorSendChat'
  | 'errorMissingSocialConfig'
  | 'errorLoginRequiredPost'
  | 'errorMissingUserIdPost'
  | 'errorCreatePost'
  | 'errorDeletePost'
  | 'errorLoginRequiredAccount'
  | 'errorMissingUserIdAccount'
  | 'errorUpdateAccount'
  | 'errorLoginRequiredSocial'
  | 'errorLoginRequiredComment'
  | 'errorMissingUserIdComment'
  | 'errorMissingPostIdComment'
  | 'errorCreateComment'
  | 'errorLoginRequiredLike'
  | 'errorMissingUserIdLike'
  | 'errorUpdateLike'
  | 'errorMissingUserIdSocial'
  | 'errorLoadSocialLinks'
  | 'errorSaveSocialLinks'
  | 'notificationCommentWithSnippet'
  | 'notificationCommentNoSnippet'
  | 'notificationLikedPost'
  | 'settingsTitle'
  | 'settingsBackToProfile'
  | 'settingsBackToList'
  | 'settingsIntro'
  | 'settingsStepLabel'
  | 'settingsProfileTitle'
  | 'settingsProfileDescription'
  | 'settingsProfileAvatarLabel'
  | 'settingsProfileFullName'
  | 'settingsProfileUsername'
  | 'settingsProfileEmail'
  | 'settingsProfileUserId'
  | 'settingsProfileCreated'
  | 'settingsProfileUpdated'
  | 'settingsSocialTitle'
  | 'settingsSocialDescription'
  | 'settingsSocialInstagramLabel'
  | 'settingsSocialTelegramLabel'
  | 'settingsSocialWhatsappLabel'
  | 'settingsSocialTiktokLabel'
  | 'settingsSocialSaveButton'
  | 'settingsSocialSuccess'
  | 'settingsSocialLoading'
  | 'settingsSecurityTitle'
  | 'settingsSecurityDescription'
  | 'settingsSecurityUsernameLabel'
  | 'settingsSecurityEmailLabel'
  | 'settingsSecurityNewPasswordLabel'
  | 'settingsSecurityConfirmPasswordLabel'
  | 'settingsSecuritySaveButton'
  | 'settingsSecuritySuccess'
  | 'settingsSecurityMismatch'
  | 'settingsSecurityRequired'
  | 'settingsThemeTitle'
  | 'settingsThemeDescription'
  | 'settingsThemeDark'
  | 'settingsThemeArt'
  | 'settingsThemeActive'
  | 'settingsLanguageTitle'
  | 'settingsLanguageDescription'
  | 'settingsLanguageEnglish'
  | 'settingsLanguageTurkish'
  | 'settingsLanguageArabic'
  | 'postTitle'
  | 'postReplyPlaceholder'
  | 'postReplyButton'
  | 'guestBannerText'
  | 'guestBannerRegister'
  | 'logout'
  | 'profilePrivacyTitle'
  | 'profilePrivacyToggle'
  | 'profilePrivacyDescription'
  | 'profilePrivacyOn'
  | 'profilePrivacyOff'
  | 'profilePrivacyPremiumRequired'
  | 'profilePrivacyPremiumDescription'
  | 'profilePrivateBanner'
  | 'profilePrivateBannerDesc'
  | 'postAccessRestricted'
  | 'postAccessRestrictedDesc'
  | 'followToView'
  | 'followToView'
  | 'privacySaveSuccess'
  | 'privacySaveError'
  | 'profilePrivacyRule1'
  | 'profilePrivacyRule2'
  | 'profilePrivacyRule3'
  | 'profilePrivacyRule4'
  | 'profilePrivacyNote'
  | 'loginWithGoogle'
  | 'registerWithGoogle'
  | 'loginWithGitHub'
  | 'registerWithGitHub'
  | 'fillAllFields'
  | 'commentReply'
  | 'commentReplyPlaceholder'
  | 'send'
  | 'authOrDivider'
  | 'authForgotPassword'
  | 'authForgotPasswordDesc'
  | 'authSendResetLink'
  | 'authResetEmailSent'
  | 'authResetEmailSentDesc'
  | 'authLoginFailed'
  | 'authRegisterFailed'
  | 'authEmailInUse'
  | 'authInvalidEmail'
  | 'authWeakPassword'
  | 'authInvalidCredentials'
  | 'authTooManyRequests'
  | 'authResetFailed'
  | 'authEnterEmail'
  | 'authAccountNotFound'
  | 'passwordTooShort'
  | 'loginWithEmail'
  | 'registerWithEmail'
  | 'subTitle'
  | 'subSubtitle'
  | 'subYearly'
  | 'subMonthly'
  | 'subDiscount'
  | 'subSavings'
  | 'subBasic'
  | 'subPremium'
  | 'subForever'
  | 'subPerMonth'
  | 'subPerYear'
  | 'subRecommended'
  | 'subEverythingIncluded'
  | 'subCurrentPlan'
  | 'subSwitchToFree'
  | 'subJoinPremium'
  | 'subProcessing'
  | 'subSecurePayment'
  | 'subCancelAnytime'
  | 'subPaymentComplete'
  | 'subLoginRequired'
  | 'subFeatureBasic1'
  | 'subFeatureBasic2'
  | 'subFeatureBasic3'
  | 'subFeatureBasic4'
  | 'subFeatureBasic5'
  | 'subFeaturePremium1'
  | 'subFeaturePremium2'
  | 'subFeaturePremium3'
  | 'subFeaturePremium4'
  | 'subFeaturePremium5'
  | 'subFeaturePremium6'
  | 'subFeaturePremium7'
  | 'subFeaturePremium8'
  | 'subFeaturePremium9'
  | 'subAllFeatures'
  | 'subCatExperience'
  | 'subCatProfile'
  | 'subCatCreator'
  | 'subAds'
  | 'subNoAds'
  | 'subReplyBoost'
  | 'subEditPost'
  | 'subLongerPosts'
  | 'subVideoDownload'
  | 'subBlueBadge'
  | 'subCustomThemes'
  | 'subNftAvatar'
  | 'subArticles'
  | 'subMonetization'
  | 'subAdvancedStats'
  | 'subCommunity'
  | 'subFooterText'
  | 'changeNameTitle'
  | 'changeNameDescription'
  | 'newDisplayName'
  | 'newUsername'
  | 'usernameAvailable'
  | 'usernameTaken'
  | 'changeNameSuccess'
  | 'changeNameError'
  | 'saveNameButton'
  | 'changeNameSaving'
  | 'usernameFormatError'
  | 'usernameLengthError';

const translations: Record<Locale, Record<TranslationKey, string>> = {
  en: {
    actionsBack: 'Back',
    actionsRefresh: 'Refresh',
    authHeroTagline: 'Simple sign-in. Calm space. Zero noise.',
    authWelcomeBack: 'Welcome Back',
    authSubtitle: 'Enter the void of pure vibes.',
    authUsernameOrEmailLabel: 'Username or Email',
    authUsernameOrEmailPlaceholder: 'username or email',
    authPasswordLabel: 'Password',
    authPasswordPlaceholder: '••••••••',
    authLoginButton: 'LOG IN',
    authLoggingIn: 'LOGGING IN...',
    authNewHere: 'New here?',
    authCreateAccount: 'Create an account',
    authJoinClub: 'Join The Club',
    authGetOroya: 'Get oroya',
    authFullNameLabel: 'Full Name',
    authFullNamePlaceholder: 'Your name',
    authUsernameLabel: 'Username',
    authUsernamePlaceholder: 'coolperson',
    authEmailLabel: 'Email',
    authEmailPlaceholder: 'human@earth.com',
    authRegisterButton: 'START BROWSING',
    authCreatingAccount: 'CREATING ACCOUNT...',
    authAlreadyHaveAccount: 'Already have an account?',
    authLogIn: 'Log In',
    authRulesLink: 'Website rules',
    authMissingApiConfig: 'Missing API config. Add the NocoDB values in .env.',
    authLoginMissingFields: 'Enter your username or email and password.',
    authRegisterMissingFields: 'Complete all fields to register.',
    authForgotPasswordButton: 'Change Password / Forgot Password',
    resetStepLabel: 'Step {{step}} of {{total}}',
    resetVerifyTitle: 'Change Password',
    resetVerifySubtitle: 'Verify your account to continue.',
    resetVerifyUsernameLabel: 'Username',
    resetVerifyUsernamePlaceholder: 'your username',
    resetVerifyEmailLabel: 'Email',
    resetVerifyEmailPlaceholder: 'your email',
    resetVerifyButton: 'Verify Account',
    resetVerifyRequired: 'Enter your username and email.',
    resetVerifyNotFound: "We couldn't find a matching account.",
    resetVerifyError: 'Unable to verify your account right now.',
    resetBackToLogin: 'Back to login',
    resetNewTitle: 'Set New Password',
    resetNewSubtitle: 'Enter your new password to finish.',
    resetNewPasswordLabel: 'New Password',
    resetNewPasswordPlaceholder: 'new password',
    resetNewConfirmLabel: 'Confirm Password',
    resetNewConfirmPlaceholder: 'confirm password',
    resetNewButton: 'Update Password',
    resetNewSuccess: 'Your password has been updated.',
    resetNewRequired: 'Fill in both password fields.',
    resetNewMismatch: 'Passwords do not match.',
    resetNewMissingVerification: 'Start with verification to reset your password.',
    resetNewError: 'Unable to update your password right now.',
    navFeed: 'Feed',
    navAlerts: 'Alerts',
    navProfile: 'Profile',
    navLogin: 'Login',
    navWritePost: 'Write a Post',
    navExplore: 'Explore',
    navPremium: 'Premium',
    navSearch: 'Search',
    navChats: 'Chats',
    searchTitle: 'Search',
    searchSubtitle: 'Find profiles and posts in one place.',
    searchLabel: 'Search the database',
    searchPlaceholder: 'Type a name, username, or keyword...',
    searchHint: 'Results update as you type.',
    searchClear: 'Clear',
    searchTabProfiles: 'Profiles',
    searchTabPosts: 'Posts',
    searchStartTyping: 'Start typing to see results.',
    searchLoadingProfiles: 'Searching profiles...',
    searchLoadingPosts: 'Searching posts...',
    searchEmptyProfiles: 'No profiles found.',
    searchEmptyPosts: 'No posts found.',
    searchErrorProfiles: 'Unable to load profiles right now.',
    searchErrorPosts: 'Unable to load posts right now.',
    searchLoadingMore: 'Loading more...',
    chatsTitle: 'Chats',
    chatsSubtitle: 'Private conversations with your community.',
    chatsSearchToggle: 'Find people',
    chatsListToggle: 'Back to chats',
    chatsLoading: 'Loading chats...',
    chatsEmpty: 'No chats yet. Start a new conversation.',
    chatsSelectPrompt: 'Select a chat to start messaging.',
    chatsNoMessages: 'No messages yet. Say hello!',
    chatsMessagePlaceholder: 'Write a message...',
    chatsSendButton: 'Send',
    categoriesTitle: 'Filter',
    categoryGames: 'Games',
    categoryPopularGames: 'Popular Games',
    categoryDiscussion: 'Discussion',
    categoryNews: 'News',
    categoryAll: 'All posts',
    categoryPopular: 'Popular',
    categoryMusic: 'Music / Songs',
    categoryTechnology: 'Technology',
    categorySoftwareCoding: 'Software / Coding',
    categoryArtificialIntelligence: 'Artificial Intelligence',
    categoryBusinessCareer: 'Business & Career',
    categoryEducation: 'Education',
    categorySports: 'Sports',
    categoryFilmTv: 'Film & TV',
    categorySocialMedia: 'Social Media',
    categoryEntrepreneurship: 'Entrepreneurship',
    categoryFinanceCrypto: 'Finance / Crypto',
    categoryArt: 'Art',
    categoryPhotography: 'Photography',
    categoryTravel: 'Travel',
    categoryLifestyle: 'Lifestyle',
    categoryEntertainment: 'Entertainment',
    notificationsTitle: 'Activity',
    notificationsLoading: 'Loading notifications...',
    notificationsEmpty: 'No notifications yet.',
    notificationsEnd: 'End of list',
    profileTitle: 'Profile',
    profileHandleFallback: 'Your account',
    profileWelcomeBack: 'Welcome back',
    profileSettingsButton: 'Settings',
    profileSharedPosts: 'Shared Posts',
    profileLikedPosts: 'Liked Posts',
    profileActivityTitle: 'Your Activity',
    profileSocialTitle: 'Social Links',
    profileEmptyShared: 'You have not shared any posts yet.',
    profileEmptyLiked: 'You have not liked any posts yet.',
    feedHeroLine1: 'No Brain.',
    feedHeroLine2: 'Just Vibes.',
    feedHeroTagline: 'The internet, but lighter.',
    feedLoadingPosts: 'Loading posts...',
    feedLoadingComments: 'Loading comments...',
    feedLoadingLikes: 'Loading likes...',
    feedEmptyPosts: 'No posts yet. Be the first to share.',
    feedEnd: 'End of the line',
    createPrompt: 'Drop a thought here...',
    createNewTransmission: 'New Transmission',
    createNewPost: 'New Post',
    createDescription: 'Keep it clear, calm, and honest. This post will be visible to others.',
    createTitleLabel: 'Title',
    createTitlePlaceholder: 'THE HEADLINE',
    createTagLabel: 'Tag',
    createTagPlaceholder: 'TAG',
    createTagExample: 'Example: Calm, Work, Ideas',
    createCategoryLabel: 'Category',
    createCategoryPlaceholder: 'Select a category',
    createContentLabel: 'Content',
    createContentPlaceholder: 'Spit it out...',
    createCharLimitExceeded: 'Character limit exceeded',
    createPosting: 'Posting...',
    createPostIt: 'Post It',
    exploreTitle: 'Explore',
    exploreSubtitle: 'Featured and newest posts based on real activity.',
    exploreTop: 'Most engaged',
    exploreNewest: 'Newest',
    exploreEmpty: 'No posts to explore yet.',
    postBrainsLabel: 'brains',
    postCommentsLabel: 'comments',
    postBrainIt: 'Brain It',
    postReply: 'Reply',
    postChat: 'Chat',
    postChatStream: 'Chat Stream',
    postNoThoughts: 'No thoughts here yet. Be the first.',
    postSaySomething: 'Say something...',
    postMenuLabel: 'Post options',
    postDeleteAction: 'Delete',
    postDeleteConfirm: 'Delete this post? This removes all comments and likes.',
    rulesTitle: 'Website Rules',
    rulesContents: 'Contents',
    rulesReadCarefully: 'Read carefully before using the platform.',
    timeJustNow: 'Just now',
    timeMinuteAgo: '{{count}} minute ago',
    timeMinutesAgo: '{{count}} minutes ago',
    timeHourAgo: '{{count}} hour ago',
    timeHoursAgo: '{{count}} hours ago',
    timeDayAgo: '{{count}} day ago',
    timeDaysAgo: '{{count}} days ago',
    userAnonymous: 'Anonymous',
    userAnonymousHandle: 'anonymous',
    userSomeone: 'someone',
    memberLabel: 'Member',
    profileRowEmpty: 'N/A',
    postUntitled: 'Untitled',
    errorMissingPostsConfig: 'Missing posts config. Check .env.',
    errorLoadPosts: 'Could not load posts.',
    errorMissingLikesConfig: 'Missing likes config. Check .env.',
    errorLoadLikes: 'Could not load likes.',
    errorMissingCommentsConfig: 'Missing comments config. Check .env.',
    errorLoadComments: 'Could not load comments.',
    errorMissingChatsConfig: 'Missing chat config. Check .env.',
    errorMissingUserIdChat: 'Missing user id for chats.',
    errorLoadChats: 'Could not load chats.',
    errorSendChat: 'Could not send message.',
    errorMissingSocialConfig: 'Missing social links config. Check .env.',
    errorLoginRequiredPost: 'Please log in to post.',
    errorMissingUserIdPost: 'Missing user id for posting.',
    errorCreatePost: 'Could not create post.',
    errorDeletePost: 'Could not delete post.',
    errorLoginRequiredAccount: 'Please log in to update your account.',
    errorMissingUserIdAccount: 'Missing user id for account updates.',
    errorUpdateAccount: 'Could not update your account.',
    errorLoginRequiredSocial: 'Please log in to update social links.',
    errorLoginRequiredComment: 'Please log in to comment.',
    errorMissingUserIdComment: 'Missing user id for comments.',
    errorMissingPostIdComment: 'Missing post id for comment.',
    errorCreateComment: 'Could not add comment.',
    errorLoginRequiredLike: 'Please log in to like posts.',
    errorMissingUserIdLike: 'Missing user id for likes.',
    errorUpdateLike: 'Could not update like.',
    errorMissingUserIdSocial: 'Missing user id for social links.',
    errorLoadSocialLinks: 'Could not load social links.',
    errorSaveSocialLinks: 'Could not update social links.',
    notificationCommentWithSnippet: 'commented on your post "{{title}}": "{{snippet}}"',
    notificationCommentNoSnippet: 'commented on your post "{{title}}"',
    notificationLikedPost: 'liked your post "{{title}}"',
    settingsTitle: 'Settings',
    settingsBackToProfile: 'Back to Profile',
    settingsBackToList: 'Back to Settings',
    settingsIntro: 'Manage your account, security, and preferences.',
    settingsStepLabel: 'Step {{count}}',
    settingsProfileTitle: 'Profile',
    settingsProfileDescription: 'Review the details tied to your account.',
    settingsProfileAvatarLabel: 'Avatar',
    settingsProfileFullName: 'Full Name',
    settingsProfileUsername: 'Username',
    settingsProfileEmail: 'Email',
    settingsProfileUserId: 'User ID',
    settingsProfileCreated: 'Created',
    settingsProfileUpdated: 'Updated',
    settingsSocialTitle: 'Social Links',
    settingsSocialDescription: 'Add or update your social profiles.',
    settingsSocialInstagramLabel: 'Instagram',
    settingsSocialTelegramLabel: 'Telegram',
    settingsSocialWhatsappLabel: 'WhatsApp',
    settingsSocialTiktokLabel: 'TikTok',
    settingsSocialSaveButton: 'Save Links',
    settingsSocialSuccess: 'Social links updated.',
    settingsSocialLoading: 'Loading social links...',
    settingsSecurityTitle: 'Change Password',
    settingsSecurityDescription: 'Update your login details.',
    settingsSecurityUsernameLabel: 'Username',
    settingsSecurityEmailLabel: 'Email',
    settingsSecurityNewPasswordLabel: 'New Password',
    settingsSecurityConfirmPasswordLabel: 'Confirm Password',
    settingsSecuritySaveButton: 'Update Password',
    settingsSecuritySuccess: 'Password updated.',
    settingsSecurityMismatch: 'Passwords do not match.',
    settingsSecurityRequired: 'Fill in all fields to update.',
    settingsThemeTitle: 'Theme',
    settingsThemeDescription: 'Switch between Dark Mode and Art Mode.',
    settingsThemeDark: 'Dark Mode',
    settingsThemeArt: 'Art Mode',
    settingsThemeActive: 'Active',
    settingsLanguageTitle: 'Language',
    settingsLanguageDescription: 'Choose the interface language.',
    settingsLanguageEnglish: 'English',
    settingsLanguageTurkish: 'Turkish',
    postTitle: 'Post Details',
    postReplyPlaceholder: 'Post your reply',
    postReplyButton: 'Reply',
    settingsLanguageArabic: 'Arabic',
    guestBannerText: 'Join our community to share your thoughts!',
    guestBannerRegister: 'Register Now',
    logout: 'Logout',
    profilePrivacyTitle: 'Profile Settings',
    profilePrivacyToggle: 'Hide Profile',
    profilePrivacyDescription: 'When enabled, only followers can see your posts and profile details.',
    profilePrivacyOn: 'Profile Hidden',
    profilePrivacyOff: 'Profile Visible',
    profilePrivacyPremiumRequired: 'Premium required',
    profilePrivacyPremiumDescription: 'Only Premium members can hide their profile.',
    profilePrivateBanner: 'This account is private',
    profilePrivateBannerDesc: 'Follow this account to see their posts and profile.',
    postAccessRestricted: 'Access Restricted',
    postAccessRestrictedDesc: 'This post belongs to a private profile. Follow to view.',
    followToView: 'Follow to view content',
    privacySaveSuccess: 'Privacy settings updated.',
    privacySaveError: 'Could not update privacy settings.',
    profilePrivacyRule1: 'Visitors cannot see your content',
    profilePrivacyRule2: 'Follower and following counts are hidden',
    profilePrivacyRule3: 'Your posts will not appear in the main feed',
    profilePrivacyRule4: 'Only your followers can access your content',
    profilePrivacyNote: 'When you turn on private mode, your existing followers will continue to see your content. New users can access your content once they follow you.',
    loginWithGoogle: 'Login with Google',
    registerWithGoogle: 'Sign up with Google',
    loginWithGitHub: 'Login with GitHub',
    registerWithGitHub: 'Sign up with GitHub',
    fillAllFields: 'Please fill all fields.',
    commentReply: 'Reply',
    commentReplyPlaceholder: 'Write a reply...',
    send: 'Send',
    authOrDivider: 'or',
    authForgotPassword: 'Forgot Password?',
    authForgotPasswordDesc: "Enter your email and we'll send you a reset link.",
    authSendResetLink: 'Send Reset Link',
    authResetEmailSent: 'Reset Email Sent',
    authResetEmailSentDesc: 'Check your inbox for password reset instructions.',
    authLoginFailed: 'Login failed. Please check your credentials.',
    authRegisterFailed: 'Registration failed. Please try again.',
    authEmailInUse: 'This email is already registered.',
    authInvalidEmail: 'Invalid email address.',
    authWeakPassword: 'Password is too weak. Use at least 6 characters.',
    authInvalidCredentials: 'Invalid email or password.',
    authTooManyRequests: 'Too many attempts. Please try again later.',
    authResetFailed: 'Could not send reset email.',
    authEnterEmail: 'Please enter your email address.',
    authAccountNotFound: 'Account not found. Please register first.',
    passwordTooShort: 'Password must be at least 6 characters.',
    loginWithEmail: 'Login with Email',
    registerWithEmail: 'Sign up with Email',
    subTitle: 'Choose Your Plan',
    subSubtitle: 'Take your experience to the next level. Create content, earn, and stand out.',
    subYearly: 'Yearly',
    subMonthly: 'Monthly',
    subDiscount: '30% Off',
    subSavings: '30% Savings',
    subBasic: 'Basic',
    subPremium: 'Premium',
    subForever: '/forever',
    subPerMonth: '/month',
    subPerYear: '/year',
    subRecommended: 'RECOMMENDED',
    subEverythingIncluded: 'Everything Included',
    subCurrentPlan: 'This is Your Current Plan',
    subSwitchToFree: 'Switch to Free',
    subJoinPremium: 'Join Premium',
    subProcessing: 'Processing...',
    subSecurePayment: '100% Secure Payment',
    subCancelAnytime: 'Cancel anytime',
    subPaymentComplete: 'Your subscription will be activated automatically when payment is complete.',
    subLoginRequired: 'Please login to make a payment.',
    subFeatureBasic1: 'Standard post creation',
    subFeatureBasic2: 'Limited character count',
    subFeatureBasic3: 'Ad-supported experience',
    subFeatureBasic4: 'Basic profile features',
    subFeatureBasic5: 'Read and reply',
    subFeaturePremium1: 'Blue Verified Badge',
    subFeaturePremium2: 'Completely Ad-Free Experience',
    subFeaturePremium3: 'Monetization Program',
    subFeaturePremium4: 'Write Long Articles',
    subFeaturePremium5: 'Download Videos 1080p',
    subFeaturePremium6: 'Featured Replies',
    subFeaturePremium7: 'Custom App Icons',
    subFeaturePremium8: 'Advanced Profile Themes',
    subFeaturePremium9: 'Encrypted Direct Messages',
    subAllFeatures: 'All Features',
    subCatExperience: 'Enhanced Experience',
    subCatProfile: 'Profile & Badge',
    subCatCreator: 'Creator Center',
    subAds: 'Yes',
    subNoAds: 'No (Ad-Free)',
    subReplyBoost: 'Reply Boost',
    subEditPost: 'Edit Post',
    subLongerPosts: 'Longer Posts',
    subVideoDownload: 'Video Download',
    subBlueBadge: 'Blue Badge',
    subCustomThemes: 'Custom Profile Themes',
    subNftAvatar: 'NFT Profile Picture',
    subArticles: 'Publish Articles',
    subMonetization: 'Monetization (Ads)',
    subAdvancedStats: 'Detailed Statistics',
    subCommunity: 'Create Community',
    subFooterText: 'Secure crypto payment with NOWPayments. Have questions? Contact support.',
    changeNameTitle: 'Change Name',
    changeNameDescription: 'Update your display name and username',
    newDisplayName: 'Display Name',
    newUsername: 'Username',
    usernameAvailable: 'Username is available',
    usernameTaken: 'This username is already taken',
    changeNameSuccess: 'Name changed successfully',
    changeNameError: 'Failed to change name',
    saveNameButton: 'Save Name',
    changeNameSaving: 'Saving...',
    usernameFormatError: 'Only letters, numbers, and underscores allowed',
    usernameLengthError: 'Username must be 3-30 characters'
  },
  tr: {
    postTitle: 'Post Details',
    postReplyPlaceholder: 'Yanıtını gönder',
    postReplyButton: 'Yanıtla',
    authForgotPasswordButton: 'Şifre Değiştir / Şifremi Unuttum',
    resetStepLabel: 'Adım {{step}} / {{total}}',
    resetVerifyTitle: 'Şifreyi değiştir',
    resetVerifySubtitle: 'Devam etmek için hesabını doğrula.',
    resetVerifyUsernameLabel: 'Kullanıcı adı',
    resetVerifyUsernamePlaceholder: 'kullanıcı adın',
    resetVerifyEmailLabel: 'E-posta',
    resetVerifyEmailPlaceholder: 'e-posta adresin',
    resetVerifyButton: 'Hesabı doğrula',
    resetVerifyRequired: 'Kullanıcı adı ve e-postanı gir.',
    resetVerifyNotFound: 'Eşleşen bir hesap bulunamadı.',
    resetVerifyError: 'Hesabın doğrulanamadı.',
    resetBackToLogin: 'Girişe dön',
    resetNewTitle: 'Yeni şifre belirle',
    resetNewSubtitle: 'Yeni şifreni girerek tamamla.',
    resetNewPasswordLabel: 'Yeni şifre',
    resetNewPasswordPlaceholder: 'yeni şifre',
    resetNewConfirmLabel: 'Şifreyi doğrula',
    resetNewConfirmPlaceholder: 'şifreyi doğrula',
    resetNewButton: 'Şifreyi güncelle',
    resetNewSuccess: 'Şifren güncellendi.',
    resetNewRequired: 'İki şifre alanını da doldur.',
    resetNewMismatch: 'Şifreler uyuşmuyor.',
    resetNewMissingVerification: 'Şifreni sıfırlamak için önce doğrulama yap.',
    resetNewError: 'Şifre güncellenemedi.',
    actionsBack: 'Geri',
    actionsRefresh: 'Yenile',
    authHeroTagline: 'Basit giriş. Sakin alan. Sıfır gürültü.',
    authWelcomeBack: 'Tekrar hoş geldin',
    authSubtitle: 'Saf vibe boşluğuna gir.',
    authUsernameOrEmailLabel: 'Kullanıcı adı veya e-posta',
    authUsernameOrEmailPlaceholder: 'kullanıcı adı veya e-posta',
    authPasswordLabel: 'Şifre',
    authPasswordPlaceholder: '••••••••',
    authLoginButton: 'GİRİŞ YAP',
    authLoggingIn: 'GİRİŞ YAPILIYOR...',
    authNewHere: 'Burada yeni misin?',
    authCreateAccount: 'Hesap oluştur',
    authJoinClub: 'Kulübe katıl',
    authGetOroya: 'oroya al',
    authFullNameLabel: 'Ad Soyad',
    authFullNamePlaceholder: 'Adın',
    authUsernameLabel: 'Kullanıcı adı',
    authUsernamePlaceholder: 'coolperson',
    authEmailLabel: 'E-posta',
    authEmailPlaceholder: 'human@earth.com',
    authRegisterButton: 'GEZİNMEYE BAŞLA',
    authCreatingAccount: 'HESAP OLUŞTURULUYOR...',
    authAlreadyHaveAccount: 'Zaten hesabın var mı?',
    authLogIn: 'Giriş yap',
    authRulesLink: 'Site kuralları',
    authMissingApiConfig: 'API yapılandırması eksik. .env içine NocoDB değerlerini ekle.',
    authLoginMissingFields: 'Kullanıcı adı veya e-posta ve şifreyi gir.',
    authRegisterMissingFields: 'Kayıt için tüm alanları doldur.',
    navFeed: 'Akış',
    navAlerts: 'Bildirimler',
    navProfile: 'Profil',
    navLogin: 'Giriş',
    navWritePost: 'Gönderi yaz',
    navExplore: 'Keşfet',
    navPremium: 'Premium',
    navSearch: 'Arama',
    navChats: 'Sohbetler',
    searchTitle: 'Arama',
    searchSubtitle: 'Profiller ve gönderiler tek yerde.',
    searchLabel: 'Veritabanında ara',
    searchPlaceholder: 'İsim, kullanıcı adı veya anahtar kelime yaz...',
    searchHint: 'Yazdıkça sonuçlar güncellenir.',
    searchClear: 'Temizle',
    searchTabProfiles: 'Profiller',
    searchTabPosts: 'Gönderiler',
    searchStartTyping: 'Sonuçları görmek için yazmaya başlayın.',
    searchLoadingProfiles: 'Profil araması yapılıyor...',
    searchLoadingPosts: 'Gönderiler aranıyor...',
    searchEmptyProfiles: 'Profil bulunamadı.',
    searchEmptyPosts: 'Gönderi bulunamadı.',
    searchErrorProfiles: 'Profil sonuçları şu anda yüklenemiyor.',
    searchErrorPosts: 'Gönderi sonuçları şu anda yüklenemiyor.',
    searchLoadingMore: 'Daha fazla yükleniyor...',
    chatsTitle: 'Sohbetler',
    chatsSubtitle: 'Topluluğunla özel sohbetler.',
    chatsSearchToggle: 'Kişi ara',
    chatsListToggle: 'Sohbetlere dön',
    chatsLoading: 'Sohbetler yükleniyor...',
    chatsEmpty: 'Henüz sohbet yok. Yeni bir sohbet başlat.',
    chatsSelectPrompt: 'Mesajlaşmak için bir sohbet seç.',
    chatsNoMessages: 'Henüz mesaj yok. Merhaba de!',
    chatsMessagePlaceholder: 'Mesaj yaz...',
    chatsSendButton: 'Gönder',
    categoriesTitle: 'Filtre',
    categoryGames: 'Oyunlar',
    categoryPopularGames: 'Popüler Oyunlar',
    categoryDiscussion: 'Tartışma',
    categoryNews: 'Haberler',
    categoryAll: 'Normal',
    categoryPopular: 'Popüler',
    categoryMusic: 'Müzik / Şarkılar',
    categoryTechnology: 'Teknoloji',
    categorySoftwareCoding: 'Yazılım / Kodlama',
    categoryArtificialIntelligence: 'Yapay Zeka',
    categoryBusinessCareer: 'İş & Kariyer',
    categoryEducation: 'Eğitim',
    categorySports: 'Spor',
    categoryFilmTv: 'Film & Dizi',
    categorySocialMedia: 'Sosyal Medya',
    categoryEntrepreneurship: 'Girişimcilik',
    categoryFinanceCrypto: 'Finans / Kripto',
    categoryArt: 'Sanat',
    categoryPhotography: 'Fotoğraf',
    categoryTravel: 'Seyahat',
    categoryLifestyle: 'Yaşam',
    categoryEntertainment: 'Eğlence',
    notificationsTitle: 'Aktivite',
    notificationsLoading: 'Bildirimler yükleniyor...',
    notificationsEmpty: 'Henüz bildirim yok.',
    notificationsEnd: 'Listenin sonu',
    profileTitle: 'Profil',
    profileHandleFallback: 'Hesabın',
    profileWelcomeBack: 'Tekrar hoş geldin',
    profileSettingsButton: 'Ayarlar',
    profileSharedPosts: 'Paylaşılan Gönderiler',
    profileLikedPosts: 'Beğenilen Gönderiler',
    profileActivityTitle: 'Aktivitelerin',
    profileSocialTitle: 'Sosyal Bağlantılar',
    profileEmptyShared: 'Henüz gönderi paylaşmadın.',
    profileEmptyLiked: 'Henüz gönderi beğenmedin.',
    feedHeroLine1: 'Beyin yok.',
    feedHeroLine2: 'Sadece vibe.',
    feedHeroTagline: 'İnternet, ama daha hafif.',
    feedLoadingPosts: 'Gönderiler yükleniyor...',
    feedLoadingComments: 'Yorumlar yükleniyor...',
    feedLoadingLikes: 'Beğeniler yükleniyor...',
    feedEmptyPosts: 'Henüz gönderi yok. İlk paylaşan sen ol.',
    feedEnd: 'Satırın sonu',
    createPrompt: 'Buraya bir düşünce bırak...',
    createNewTransmission: 'Yeni iletim',
    createNewPost: 'Yeni Gönderi',
    createDescription: 'Açık, sakin ve dürüst ol. Bu gönderi diğerleri tarafından görülecek.',
    createTitleLabel: 'Başlık',
    createTitlePlaceholder: 'BAŞLIK',
    createTagLabel: 'Etiket',
    createTagPlaceholder: 'ETİKET',
    createTagExample: 'Örnek: Sakin, İş, Fikirler',
    createCategoryLabel: 'Kategori',
    createCategoryPlaceholder: 'Kategori seç',
    createContentLabel: 'İçerik',
    createContentPlaceholder: 'Dök içini...',
    createCharLimitExceeded: 'Karakter limiti aşıldı',
    createPosting: 'Paylaşılıyor...',
    createPostIt: 'Paylaş',
    exploreTitle: 'Keşfet',
    exploreSubtitle: 'Gerçek etkileşime göre öne çıkan ve en yeni gönderiler.',
    exploreTop: 'En çok etkileşim',
    exploreNewest: 'En yeni',
    exploreEmpty: 'Keşfedecek gönderi yok.',
    postBrainsLabel: 'beyin',
    postCommentsLabel: 'yorum',
    postBrainIt: 'Beğen',
    postReply: 'Yanıtla',
    postChat: 'Sohbet',
    postChatStream: 'Sohbet Akışı',
    postNoThoughts: 'Henüz düşünce yok. İlk sen yaz.',
    postSaySomething: 'Bir şey söyle...',
    postMenuLabel: 'Gönderi seçenekleri',
    postDeleteAction: 'Sil',
    postDeleteConfirm: 'Bu gönderi silinsin mi? Tüm yorumlar ve beğeniler kaldırılır.',
    rulesTitle: 'Site Kuralları',
    rulesContents: 'İçindekiler',
    rulesReadCarefully: 'Platformu kullanmadan önce dikkatle oku.',
    timeJustNow: 'Az önce',
    timeMinuteAgo: '{{count}} dakika önce',
    timeMinutesAgo: '{{count}} dakika önce',
    timeHourAgo: '{{count}} saat önce',
    timeHoursAgo: '{{count}} saat önce',
    timeDayAgo: '{{count}} gün önce',
    timeDaysAgo: '{{count}} gün önce',
    userAnonymous: 'Anonim',
    userAnonymousHandle: 'anonim',
    userSomeone: 'birisi',
    memberLabel: 'Üye',
    profileRowEmpty: 'Yok',
    postUntitled: 'Başlıksız',
    errorMissingPostsConfig: 'Gönderi ayarları eksik. .env dosyasını kontrol et.',
    errorLoadPosts: 'Gönderiler yüklenemedi.',
    errorMissingLikesConfig: 'Beğeni ayarları eksik. .env dosyasını kontrol et.',
    errorLoadLikes: 'Beğeniler yüklenemedi.',
    errorMissingCommentsConfig: 'Yorum ayarları eksik. .env dosyasını kontrol et.',
    errorLoadComments: 'Yorumlar yüklenemedi.',
    errorMissingChatsConfig: 'Sohbet ayarları eksik. .env dosyasını kontrol et.',
    errorMissingUserIdChat: 'Sohbetler için kullanıcı kimliği eksik.',
    errorLoadChats: 'Sohbetler yüklenemedi.',
    errorSendChat: 'Mesaj gönderilemedi.',
    errorMissingSocialConfig: 'Sosyal bağlantı ayarları eksik. .env dosyasını kontrol et.',
    errorLoginRequiredPost: 'Gönderi paylaşmak için giriş yap.',
    errorMissingUserIdPost: 'Gönderi için kullanıcı kimliği eksik.',
    errorCreatePost: 'Gönderi oluşturulamadı.',
    errorDeletePost: 'Gönderi silinemedi.',
    errorLoginRequiredAccount: 'Hesabı güncellemek için giriş yap.',
    errorMissingUserIdAccount: 'Hesap güncellemesi için kullanıcı kimliği eksik.',
    errorUpdateAccount: 'Hesap güncellenemedi.',
    errorLoginRequiredSocial: 'Sosyal bağlantıları güncellemek için giriş yap.',
    errorLoginRequiredComment: 'Yorum yapmak için giriş yap.',
    errorMissingUserIdComment: 'Yorumlar için kullanıcı kimliği eksik.',
    errorMissingPostIdComment: 'Yorum için gönderi kimliği eksik.',
    errorCreateComment: 'Yorum eklenemedi.',
    errorLoginRequiredLike: 'Gönderileri beğenmek için giriş yap.',
    errorMissingUserIdLike: 'Beğeniler için kullanıcı kimliği eksik.',
    errorUpdateLike: 'Beğeni güncellenemedi.',
    errorMissingUserIdSocial: 'Sosyal bağlantılar için kullanıcı kimliği eksik.',
    errorLoadSocialLinks: 'Sosyal bağlantılar yüklenemedi.',
    errorSaveSocialLinks: 'Sosyal bağlantılar güncellenemedi.',
    notificationCommentWithSnippet: '"{{title}}" gönderine yorum yaptı: "{{snippet}}"',
    notificationCommentNoSnippet: '"{{title}}" gönderine yorum yaptı',
    notificationLikedPost: '"{{title}}" gönderini beğendi',
    settingsTitle: 'Ayarlar',
    settingsBackToProfile: 'Profile dön',
    settingsBackToList: 'Ayarlara dön',
    settingsIntro: 'Hesabını, güvenliği ve tercihlerini yönet.',
    settingsStepLabel: 'Adım {{count}}',
    settingsProfileTitle: 'Profil',
    settingsProfileDescription: 'Hesabına bağlı detayları gözden geçir.',
    settingsProfileAvatarLabel: 'Avatar',
    settingsProfileFullName: 'Ad Soyad',
    settingsProfileUsername: 'Kullanıcı adı',
    settingsProfileEmail: 'E-posta',
    settingsProfileUserId: 'Kullanıcı ID',
    settingsProfileCreated: 'Oluşturulma',
    settingsProfileUpdated: 'Güncelleme',
    settingsSocialTitle: 'Sosyal Bağlantılar',
    settingsSocialDescription: 'Sosyal profillerini ekle veya güncelle.',
    settingsSocialInstagramLabel: 'Instagram',
    settingsSocialTelegramLabel: 'Telegram',
    settingsSocialWhatsappLabel: 'WhatsApp',
    settingsSocialTiktokLabel: 'TikTok',
    settingsSocialSaveButton: 'Bağlantıları Kaydet',
    settingsSocialSuccess: 'Sosyal bağlantılar güncellendi.',
    settingsSocialLoading: 'Sosyal bağlantılar yükleniyor...',
    settingsSecurityTitle: 'Şifreyi değiştir',
    settingsSecurityDescription: 'Giriş bilgilerini güncelle.',
    settingsSecurityUsernameLabel: 'Kullanıcı adı',
    settingsSecurityEmailLabel: 'E-posta',
    settingsSecurityNewPasswordLabel: 'Yeni şifre',
    settingsSecurityConfirmPasswordLabel: 'Şifreyi doğrula',
    settingsSecuritySaveButton: 'Şifreyi güncelle',
    settingsSecuritySuccess: 'Şifre güncellendi.',
    settingsSecurityMismatch: 'Şifreler uyuşmuyor.',
    settingsSecurityRequired: 'Güncellemek için tüm alanları doldur.',
    settingsThemeTitle: 'Tema',
    settingsThemeDescription: 'Karanlık Mod ve Sanat Modu arasında geçiş yap.',
    settingsThemeDark: 'Karanlık Mod',
    settingsThemeArt: 'Sanat Modu',
    settingsThemeActive: 'Aktif',
    settingsLanguageTitle: 'Dil',
    settingsLanguageDescription: 'Arayüz dilini seç.',
    settingsLanguageEnglish: 'İngilizce',
    settingsLanguageTurkish: 'Türkçe',
    settingsLanguageArabic: 'Arapça',
    guestBannerText: 'Düşüncelerini paylaşmak için topluluğumuza katıl!',
    guestBannerRegister: 'Hemen Kayıt Ol',
    logout: 'Çıkış Yap',
    profilePrivacyTitle: 'Profil Ayarları',
    profilePrivacyToggle: 'Profili Gizle',
    profilePrivacyDescription: 'Aktif olduğunda, sadece takipçileriniz gönderilerinizi ve profil detaylarınızı görebilir.',
    profilePrivacyOn: 'Profil Gizli',
    profilePrivacyOff: 'Profil Görünür',
    profilePrivacyPremiumRequired: 'Premium gerekli',
    profilePrivacyPremiumDescription: 'Profili gizleme özelliği yalnızca Premium üyeler içindir.',
    profilePrivateBanner: 'Bu hesap gizli',
    profilePrivateBannerDesc: 'Bu hesabın gönderilerini ve profilini görmek için takip edin.',
    postAccessRestricted: 'Erişim Kısıtlı',
    postAccessRestrictedDesc: 'Bu gönderi gizli bir profile ait. Görüntülemek için takip edin.',
    followToView: 'İçeriği görmek için takip edin',
    privacySaveSuccess: 'Gizlilik ayarları güncellendi.',
    privacySaveError: 'Gizlilik ayarları güncellenemedi.',
    profilePrivacyRule1: 'Profilinizi ziyaret edenler içerikleri göremez',
    profilePrivacyRule2: 'Takipçi ve takip sayıları gizlenir',
    profilePrivacyRule3: 'Gönderileriniz ana akışta görünmez',
    profilePrivacyRule4: 'Sadece takipçileriniz içeriklerinize erişebilir',
    profilePrivacyNote: 'Gizli modu açtığınızda, mevcut takipçileriniz içeriklerini görmeye devam eder. Yeni kullanıcılar sizi takip ettiğinde içeriklerinize erişebilir.',
    loginWithGoogle: 'Google ile Giriş Yap',
    registerWithGoogle: 'Google ile Kayıt Ol',
    loginWithGitHub: 'GitHub ile Giriş Yap',
    registerWithGitHub: 'GitHub ile Kayıt Ol',
    fillAllFields: 'Lütfen tüm alanları doldurun.',
    commentReply: 'Yanıtla',
    commentReplyPlaceholder: 'Bir yanıt yaz...',
    send: 'Gönder',
    authOrDivider: 'veya',
    authForgotPassword: 'Şifremi Unuttum?',
    authForgotPasswordDesc: 'E-posta adresinizi girin, size sıfırlama bağlantısı gönderelim.',
    authSendResetLink: 'Sıfırlama Bağlantısı Gönder',
    authResetEmailSent: 'Sıfırlama E-postası Gönderildi',
    authResetEmailSentDesc: 'Şifre sıfırlama talimatları için gelen kutunuzu kontrol edin.',
    authLoginFailed: 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.',
    authRegisterFailed: 'Kayıt başarısız. Lütfen tekrar deneyin.',
    authEmailInUse: 'Bu e-posta zaten kayıtlı.',
    authInvalidEmail: 'Geçersiz e-posta adresi.',
    authWeakPassword: 'Şifre çok zayıf. En az 6 karakter kullanın.',
    authInvalidCredentials: 'Geçersiz e-posta veya şifre.',
    authTooManyRequests: 'Çok fazla deneme. Lütfen daha sonra tekrar deneyin.',
    authResetFailed: 'Sıfırlama e-postası gönderilemedi.',
    authEnterEmail: 'Lütfen e-posta adresinizi girin.',
    authAccountNotFound: 'Hesap bulunamadı. Lütfen önce kayıt olun.',
    passwordTooShort: 'Şifre en az 6 karakter olmalıdır.',
    loginWithEmail: 'E-posta ile Giriş Yap',
    registerWithEmail: 'E-posta ile Kayıt Ol',
    subTitle: 'Planınızı Seçin',
    subSubtitle: 'Deneyiminizi bir üst seviyeye taşıyın. İçerik üretin, kazanın ve öne çıkın.',
    subYearly: 'Yıllık',
    subMonthly: 'Aylık',
    subDiscount: '%30 İndirim',
    subSavings: '%30 Tasarruf',
    subBasic: 'Temel',
    subPremium: 'Premium',
    subForever: '/sonsuza kadar',
    subPerMonth: '/ay',
    subPerYear: '/yıl',
    subRecommended: 'ÖNERİLEN',
    subEverythingIncluded: 'Her Şey Dahil',
    subCurrentPlan: 'Bu Sizin Mevcut Planınız',
    subSwitchToFree: 'Ücretsiz Plana Geç',
    subJoinPremium: "Premium'a Katıl",
    subProcessing: 'İşleniyor...',
    subSecurePayment: '%100 Güvenli Ödeme',
    subCancelAnytime: 'İstediğiniz zaman iptal edin',
    subPaymentComplete: 'Ödeme tamamlandığında aboneliğiniz otomatik olarak aktifleştirilecektir.',
    subLoginRequired: 'Ödeme yapmak için lütfen giriş yapın.',
    subFeatureBasic1: 'Standart gönderi oluşturma',
    subFeatureBasic2: 'Sınırlı karakter sayısı',
    subFeatureBasic3: 'Reklamlı deneyim',
    subFeatureBasic4: 'Temel profil özellikleri',
    subFeatureBasic5: 'Okuma ve yanıtlama',
    subFeaturePremium1: 'Mavi Onaylanmış Rozet',
    subFeaturePremium2: 'Tamamen Reklamsız Deneyim',
    subFeaturePremium3: 'Para Kazanma Programı',
    subFeaturePremium4: 'Uzun Makaleler Yazma',
    subFeaturePremium5: 'Videoları İndirme 1080p',
    subFeaturePremium6: 'Öne Çıkarılan Yanıtlar',
    subFeaturePremium7: 'Özel Uygulama İkonları',
    subFeaturePremium8: 'Gelişmiş Profil Temaları',
    subFeaturePremium9: 'Şifreli Direkt Mesajlar',
    subAllFeatures: 'Tüm Özellikler',
    subCatExperience: 'Gelişmiş Deneyim',
    subCatProfile: 'Profil & Rozet',
    subCatCreator: 'İçerik Üretici Merkezi',
    subAds: 'Var',
    subNoAds: 'Yok (Reklamsız)',
    subReplyBoost: 'Yanıt öne çıkarma',
    subEditPost: 'Gönderiyi düzenle',
    subLongerPosts: 'Daha uzun gönderiler',
    subVideoDownload: 'Video indirme',
    subBlueBadge: 'Mavi Onay Rozeti',
    subCustomThemes: 'Özel profil temaları',
    subNftAvatar: 'NFT Profil Resmi',
    subArticles: 'Makale yayınlama',
    subMonetization: 'Para Kazanma (Ads)',
    subAdvancedStats: 'Detaylı İstatistikler',
    subCommunity: 'Topluluk Oluşturma',
    subFooterText: 'NOWPayments ile güvenli kripto ödeme. Sorularınız mı var? Destek ekibine ulaşın.',
    changeNameTitle: 'İsim Değiştir',
    changeNameDescription: 'Görünen ad ve kullanıcı adınızı güncelleyin',
    newDisplayName: 'Görünen Ad',
    newUsername: 'Kullanıcı Adı',
    usernameAvailable: 'Kullanıcı adı müsait',
    usernameTaken: 'Bu kullanıcı adı zaten alınmış',
    changeNameSuccess: 'İsim başarıyla değiştirildi',
    changeNameError: 'İsim değiştirilemedi',
    saveNameButton: 'İsmi Kaydet',
    changeNameSaving: 'Kaydediliyor...',
    usernameFormatError: 'Sadece harf, rakam ve alt çizgi kullanılabilir',
    usernameLengthError: 'Kullanıcı adı 3-30 karakter olmalıdır'
  },
  ar: {
    changeNameTitle: 'تغيير الاسم',
    changeNameDescription: 'تحديث اسم العرض واسم المستخدم الخاص بك',
    newDisplayName: 'اسم العرض الجديد',
    newUsername: 'اسم المستخدم الجديد',
    usernameAvailable: 'اسم المستخدم متاح',
    usernameTaken: 'اسم المستخدم هذا محجوز بالفعل',
    changeNameSuccess: 'تم تغيير الاسم بنجاح',
    changeNameError: 'تعذر تغيير الاسم',
    saveNameButton: 'حفظ الاسم',
    changeNameSaving: 'جارٍ الحفظ...',
    usernameFormatError: 'يمكن استخدام الأحرف والأرقام والشرطات السفلية فقط',
    usernameLengthError: 'يجب أن يتراوح طول اسم المستخدم بين 3 و 30 حرفًا',
    authForgotPasswordButton: 'تغيير كلمة المرور / نسيت كلمة المرور',
    resetStepLabel: 'الخطوة {{step}} من {{total}}',
    resetVerifyTitle: 'تغيير كلمة المرور',
    resetVerifySubtitle: 'تحقق من حسابك للمتابعة.',
    resetVerifyUsernameLabel: 'اسم المستخدم',
    resetVerifyUsernamePlaceholder: 'اسم المستخدم',
    resetVerifyEmailLabel: 'البريد الإلكتروني',
    resetVerifyEmailPlaceholder: 'بريدك الإلكتروني',
    resetVerifyButton: 'تحقق من الحساب',
    resetVerifyRequired: 'أدخل اسم المستخدم والبريد الإلكتروني.',
    resetVerifyNotFound: 'لم نتمكن من العثور على حساب مطابق.',
    resetVerifyError: 'تعذر التحقق من الحساب الآن.',
    resetBackToLogin: 'العودة لتسجيل الدخول',
    resetNewTitle: 'تعيين كلمة مرور جديدة',
    resetNewSubtitle: 'أدخل كلمة المرور الجديدة لإكمال العملية.',
    resetNewPasswordLabel: 'كلمة مرور جديدة',
    resetNewPasswordPlaceholder: 'كلمة المرور الجديدة',
    resetNewConfirmLabel: 'تأكيد كلمة المرور',
    resetNewConfirmPlaceholder: 'تأكيد كلمة المرور',
    resetNewButton: 'تحديث كلمة المرور',
    resetNewSuccess: 'تم تحديث كلمة المرور.',
    resetNewRequired: 'املأ حقلي كلمة المرور.',
    resetNewMismatch: 'كلمتا المرور غير متطابقتين.',
    resetNewMissingVerification: 'ابدأ بالتحقق لإعادة تعيين كلمة المرور.',
    resetNewError: 'تعذر تحديث كلمة المرور الآن.',
    actionsBack: 'رجوع',
    actionsRefresh: 'تحديث',
    authHeroTagline: 'تسجيل دخول بسيط. مساحة هادئة. بلا ضوضاء.',
    authWelcomeBack: 'مرحبًا بعودتك',
    authSubtitle: 'ادخل فراغ المشاعر الصافية.',
    authUsernameOrEmailLabel: 'اسم المستخدم أو البريد الإلكتروني',
    authUsernameOrEmailPlaceholder: 'اسم المستخدم أو البريد الإلكتروني',
    authPasswordLabel: 'كلمة المرور',
    authPasswordPlaceholder: '••••••••',
    authLoginButton: 'تسجيل الدخول',
    authLoggingIn: 'جارٍ تسجيل الدخول...',
    authNewHere: 'جديد هنا؟',
    authCreateAccount: 'أنشئ حسابًا',
    authJoinClub: 'انضم إلى النادي',
    authGetOroya: 'احصل على oroya',
    authFullNameLabel: 'الاسم الكامل',
    authFullNamePlaceholder: 'اسمك',
    authUsernameLabel: 'اسم المستخدم',
    authUsernamePlaceholder: 'coolperson',
    authEmailLabel: 'البريد الإلكتروني',
    authEmailPlaceholder: 'human@earth.com',
    authRegisterButton: 'ابدأ التصفح',
    authCreatingAccount: 'جارٍ إنشاء الحساب...',
    authAlreadyHaveAccount: 'لديك حساب بالفعل؟',
    authLogIn: 'تسجيل الدخول',
    authRulesLink: 'قواعد الموقع',
    authMissingApiConfig: 'إعدادات API مفقودة. أضف قيم NocoDB في .env.',
    authLoginMissingFields: 'أدخل اسم المستخدم أو البريد الإلكتروني وكلمة المرور.',
    authRegisterMissingFields: 'أكمل جميع الحقول للتسجيل.',
    navFeed: 'الخلاصة',
    navAlerts: 'التنبيهات',
    navProfile: 'الملف الشخصي',
    navLogin: 'تسجيل الدخول',
    navWritePost: 'اكتب منشورًا',
    navExplore: 'استكشاف',
    navPremium: '???????',
    navSearch: 'بحث',
    navChats: 'المحادثات',
    searchTitle: 'بحث',
    searchSubtitle: 'اعثر على الملفات الشخصية والمنشورات في مكان واحد.',
    searchLabel: 'ابحث في قاعدة البيانات',
    searchPlaceholder: 'اكتب اسمًا أو اسم مستخدم أو كلمة مفتاحية...',
    searchHint: 'يتم تحديث النتائج أثناء الكتابة.',
    searchClear: 'مسح',
    searchTabProfiles: 'الملفات الشخصية',
    searchTabPosts: 'المنشورات',
    searchStartTyping: 'ابدأ الكتابة لعرض النتائج.',
    searchLoadingProfiles: 'جارٍ البحث عن الملفات الشخصية...',
    searchLoadingPosts: 'جارٍ البحث عن المنشورات...',
    searchEmptyProfiles: 'لم يتم العثور على ملفات شخصية.',
    searchEmptyPosts: 'لم يتم العثور على منشورات.',
    searchErrorProfiles: 'تعذر تحميل الملفات الشخصية الآن.',
    searchErrorPosts: 'تعذر تحميل المنشورات الآن.',
    searchLoadingMore: 'جارٍ تحميل المزيد...',
    chatsTitle: 'المحادثات',
    chatsSubtitle: 'محادثات خاصة مع مجتمعك.',
    chatsSearchToggle: 'ابحث عن أشخاص',
    chatsListToggle: 'العودة للمحادثات',
    chatsLoading: 'جارٍ تحميل المحادثات...',
    chatsEmpty: 'لا توجد محادثات بعد. ابدأ محادثة جديدة.',
    chatsSelectPrompt: 'اختر محادثة لبدء الرسائل.',
    chatsNoMessages: 'لا توجد رسائل بعد. قل مرحبًا!',
    chatsMessagePlaceholder: 'اكتب رسالة...',
    chatsSendButton: 'إرسال',
    categoriesTitle: 'تصفية',
    categoryGames: 'الألعاب',
    categoryPopularGames: 'الألعاب الشائعة',
    categoryDiscussion: 'نقاش',
    categoryNews: 'الأخبار',
    categoryAll: 'كل المنشورات',
    categoryPopular: 'شائع',
    categoryMusic: 'الموسيقى / الأغاني',
    categoryTechnology: 'التكنولوجيا',
    categorySoftwareCoding: 'البرمجة / البرمجيات',
    categoryArtificialIntelligence: 'الذكاء الاصطناعي',
    categoryBusinessCareer: 'الأعمال والوظائف',
    categoryEducation: 'التعليم',
    categorySports: 'الرياضة',
    categoryFilmTv: 'الأفلام والمسلسلات',
    categorySocialMedia: 'وسائل التواصل الاجتماعي',
    categoryEntrepreneurship: 'ريادة الأعمال',
    categoryFinanceCrypto: 'التمويل / العملات الرقمية',
    categoryArt: 'الفن',
    categoryPhotography: 'التصوير',
    categoryTravel: 'السفر',
    categoryLifestyle: 'أسلوب الحياة',
    categoryEntertainment: 'الترفيه',
    notificationsTitle: 'النشاط',
    notificationsLoading: 'جارٍ تحميل الإشعارات...',
    notificationsEmpty: 'لا توجد إشعارات بعد.',
    notificationsEnd: 'نهاية القائمة',
    profileTitle: 'الملف الشخصي',
    profileHandleFallback: 'حسابك',
    profileWelcomeBack: 'مرحبًا بعودتك',
    profileSettingsButton: 'الإعدادات',
    profileSharedPosts: 'المنشورات المشتركة',
    profileLikedPosts: 'المنشورات المعجبة',
    profileActivityTitle: 'نشاطك',
    profileSocialTitle: 'روابط اجتماعية',
    profileEmptyShared: 'لم تشارك أي منشورات بعد.',
    profileEmptyLiked: 'لم تعجب بأي منشورات بعد.',
    feedHeroLine1: 'بدون عقل.',
    feedHeroLine2: 'فقط إحساس.',
    feedHeroTagline: 'الإنترنت، لكن أخف.',
    feedLoadingPosts: 'جارٍ تحميل المنشورات...',
    feedLoadingComments: 'جارٍ تحميل التعليقات...',
    feedLoadingLikes: 'جارٍ تحميل الإعجابات...',
    feedEmptyPosts: 'لا توجد منشورات بعد. كن أول من يشارك.',
    feedEnd: 'نهاية السطر',
    createPrompt: 'اكتب فكرة هنا...',
    createNewTransmission: 'إرسال جديد',
    createNewPost: 'منشور جديد',
    createDescription: 'اجعله واضحًا وهادئًا وصادقًا. سيظهر هذا المنشور للآخرين.',
    createTitleLabel: 'العنوان',
    createTitlePlaceholder: 'العنوان',
    createTagLabel: 'الوسم',
    createTagPlaceholder: 'وسم',
    createTagExample: 'مثال: هدوء، عمل، أفكار',
    createCategoryLabel: 'الفئة',
    createCategoryPlaceholder: 'اختر فئة',
    createContentLabel: 'المحتوى',
    createContentPlaceholder: 'قل ما لديك...',
    createCharLimitExceeded: 'تم تجاوز حد الأحرف',
    createPosting: 'جارٍ النشر...',
    createPostIt: 'انشره',
    exploreTitle: 'استكشاف',
    exploreSubtitle: 'منشورات مميزة والأحدث حسب التفاعل الحقيقي.',
    exploreTop: 'الأكثر تفاعلاً',
    exploreNewest: 'الأحدث',
    exploreEmpty: 'لا توجد منشورات للاستكشاف بعد.',
    postBrainsLabel: 'عقول',
    postCommentsLabel: 'تعليقات',
    postBrainIt: 'أعجبني',
    postReply: 'رد',
    postChat: 'دردشة',
    postChatStream: 'سجل الدردشة',
    postNoThoughts: 'لا توجد أفكار بعد. كن أول من يكتب.',
    postSaySomething: 'قل شيئًا...',
    postMenuLabel: 'خيارات المنشور',
    postDeleteAction: 'حذف',
    postDeleteConfirm: 'هل تريد حذف هذا المنشور؟ سيتم حذف جميع التعليقات والإعجابات.',
    rulesTitle: 'قواعد الموقع',
    rulesContents: 'المحتويات',
    rulesReadCarefully: 'اقرأ بعناية قبل استخدام المنصة.',
    timeJustNow: 'الآن',
    timeMinuteAgo: 'قبل {{count}} دقيقة',
    timeMinutesAgo: 'قبل {{count}} دقيقة',
    timeHourAgo: 'قبل {{count}} ساعة',
    timeHoursAgo: 'قبل {{count}} ساعة',
    timeDayAgo: 'قبل {{count}} يوم',
    timeDaysAgo: 'قبل {{count}} يوم',
    userAnonymous: 'مجهول',
    userAnonymousHandle: 'مجهول',
    userSomeone: 'شخص ما',
    memberLabel: 'عضو',
    profileRowEmpty: 'غير متاح',
    postUntitled: 'بدون عنوان',
    errorMissingPostsConfig: 'إعدادات المنشورات مفقودة. تحقق من .env.',
    errorLoadPosts: 'تعذر تحميل المنشورات.',
    errorMissingLikesConfig: 'إعدادات الإعجابات مفقودة. تحقق من .env.',
    errorLoadLikes: 'تعذر تحميل الإعجابات.',
    errorMissingCommentsConfig: 'إعدادات التعليقات مفقودة. تحقق من .env.',
    errorLoadComments: 'تعذر تحميل التعليقات.',
    errorMissingChatsConfig: 'إعدادات الدردشة مفقودة. تحقق من .env.',
    errorMissingUserIdChat: 'معرّف المستخدم مفقود للمحادثات.',
    errorLoadChats: 'تعذر تحميل المحادثات.',
    errorSendChat: 'تعذر إرسال الرسالة.',
    errorMissingSocialConfig: 'إعدادات الروابط الاجتماعية مفقودة. تحقق من .env.',
    errorLoginRequiredPost: 'يرجى تسجيل الدخول للنشر.',
    errorMissingUserIdPost: 'معرّف المستخدم مفقود للنشر.',
    errorCreatePost: 'تعذر إنشاء المنشور.',
    errorDeletePost: 'تعذر حذف المنشور.',
    errorLoginRequiredAccount: 'يرجى تسجيل الدخول لتحديث الحساب.',
    errorMissingUserIdAccount: 'معرّف المستخدم مفقود لتحديث الحساب.',
    errorUpdateAccount: 'تعذر تحديث الحساب.',
    errorLoginRequiredSocial: 'يرجى تسجيل الدخول لتحديث الروابط الاجتماعية.',
    errorLoginRequiredComment: 'يرجى تسجيل الدخول للتعليق.',
    errorMissingUserIdComment: 'معرّف المستخدم مفقود للتعليقات.',
    errorMissingPostIdComment: 'معرّف المنشور مفقود للتعليق.',
    errorCreateComment: 'تعذر إضافة التعليق.',
    errorLoginRequiredLike: 'يرجى تسجيل الدخول للإعجاب بالمنشورات.',
    errorMissingUserIdLike: 'معرّف المستخدم مفقود للإعجابات.',
    errorUpdateLike: 'تعذر تحديث الإعجاب.',
    errorMissingUserIdSocial: 'معرّف المستخدم مفقود للروابط الاجتماعية.',
    errorLoadSocialLinks: 'تعذر تحميل الروابط الاجتماعية.',
    errorSaveSocialLinks: 'تعذر تحديث الروابط الاجتماعية.',
    notificationCommentWithSnippet: 'علّق على منشورك "{{title}}": "{{snippet}}"',
    notificationCommentNoSnippet: 'علّق على منشورك "{{title}}"',
    notificationLikedPost: 'أعجب بمنشورك "{{title}}"',
    settingsTitle: 'الإعدادات',
    settingsBackToProfile: 'العودة إلى الملف الشخصي',
    settingsBackToList: 'العودة إلى الإعدادات',
    settingsIntro: 'أدر حسابك والأمان والتفضيلات.',
    settingsStepLabel: 'الخطوة {{count}}',
    settingsProfileTitle: 'الملف الشخصي',
    settingsProfileDescription: 'راجع التفاصيل المرتبطة بحسابك.',
    settingsProfileAvatarLabel: 'الصورة الرمزية',
    settingsProfileFullName: 'الاسم الكامل',
    settingsProfileUsername: 'اسم المستخدم',
    settingsProfileEmail: 'البريد الإلكتروني',
    settingsProfileUserId: 'معرّف المستخدم',
    settingsProfileCreated: 'تاريخ الإنشاء',
    settingsProfileUpdated: 'آخر تحديث',
    settingsSocialTitle: 'روابط اجتماعية',
    settingsSocialDescription: 'أضف روابط حساباتك الاجتماعية أو حدّثها.',
    settingsSocialInstagramLabel: 'Instagram',
    settingsSocialTelegramLabel: 'Telegram',
    settingsSocialWhatsappLabel: 'WhatsApp',
    settingsSocialTiktokLabel: 'TikTok',
    settingsSocialSaveButton: 'احفظ الروابط',
    settingsSocialSuccess: 'تم تحديث الروابط الاجتماعية.',
    settingsSocialLoading: 'جارٍ تحميل الروابط الاجتماعية...',
    settingsSecurityTitle: 'تغيير كلمة المرور',
    settingsSecurityDescription: 'حدّث تفاصيل تسجيل الدخول.',
    settingsSecurityUsernameLabel: 'اسم المستخدم',
    settingsSecurityEmailLabel: 'البريد الإلكتروني',
    settingsSecurityNewPasswordLabel: 'كلمة مرور جديدة',
    settingsSecurityConfirmPasswordLabel: 'تأكيد كلمة المرور',
    settingsSecuritySaveButton: 'تحديث كلمة المرور',
    settingsSecuritySuccess: 'تم تحديث كلمة المرور.',
    settingsSecurityMismatch: 'كلمتا المرور غير متطابقتين.',
    settingsSecurityRequired: 'املأ جميع الحقول للتحديث.',
    settingsThemeTitle: 'السمة',
    settingsThemeDescription: 'بدّل بين الوضع الداكن ووضع الفن.',
    settingsThemeDark: 'الوضع الداكن',
    settingsThemeArt: 'وضع الفن',
    settingsThemeActive: 'نشط',
    settingsLanguageTitle: 'اللغة',
    settingsLanguageDescription: 'اختر لغة الواجهة.',
    settingsLanguageEnglish: 'الإنجليزية',
    settingsLanguageTurkish: 'التركية',
    settingsLanguageArabic: 'العربية',
    postTitle: 'تفاصيل المنشور',
    postReplyPlaceholder: 'أضف ردك',
    postReplyButton: 'رد',
    guestBannerText: 'انضم إلى مجتمعنا لمشاركة أفكارك!',
    guestBannerRegister: 'سجل الآن',
    logout: 'تسجيل الخروج',
    profilePrivacyTitle: 'إعدادات الملف الشخصي',
    profilePrivacyToggle: 'إخفاء الملف الشخصي',
    profilePrivacyDescription: 'عند التفعيل، يمكن للمتابعين فقط رؤية منشوراتك وتفاصيل ملفك الشخصي.',
    profilePrivacyOn: 'الملف مخفي',
    profilePrivacyOff: 'الملف مرئي',
    profilePrivacyPremiumRequired: 'يتطلب بريميوم',
    profilePrivacyPremiumDescription: 'ميزة إخفاء الملف الشخصي متاحة لمشتركي بريميوم فقط.',
    profilePrivateBanner: 'هذا الحساب خاص',
    profilePrivateBannerDesc: 'تابع هذا الحساب لرؤية منشوراته وملفه الشخصي.',
    postAccessRestricted: 'الوصول مقيد',
    postAccessRestrictedDesc: 'هذا المنشور ينتمي إلى ملف شخصي خاص. تابع للمشاهدة.',
    followToView: 'تابع لعرض المحتوى',
    privacySaveSuccess: 'تم تحديث إعدادات الخصوصية.',
    privacySaveError: 'تعذر تحديث إعدادات الخصوصية.',
    profilePrivacyRule1: 'لا يمكن للزوار رؤية المحتوى الخاص بك',
    profilePrivacyRule2: 'أعداد المتابعين والمتابَعين مخفية',
    profilePrivacyRule3: 'لن تظهر منشوراتك في الموجز الرئيسي',
    profilePrivacyRule4: 'يمكن لمتابعيك فقط الوصول إلى المحتوى الخاص بك',
    profilePrivacyNote: 'عند تشغيل الوضع الخاص، سيستمر متابعوك الحاليون في رؤية المحتوى الخاص بك. يمكن للمستخدمين الجدد الوصول إلى المحتوى الخاص بك بمجرد متابعتك.',
    loginWithGoogle: 'تسجيل الدخول عبر Google',
    registerWithGoogle: 'التسجيل عبر Google',
    loginWithGitHub: 'تسجيل الدخول عبر GitHub',
    registerWithGitHub: 'التسجيل عبر GitHub',
    fillAllFields: 'يرجى ملء جميع الحقول.',
    commentReply: 'رد',
    commentReplyPlaceholder: 'اكتب ردًا...',
    send: 'إرسال',
    authOrDivider: 'أو',
    authForgotPassword: 'نسيت كلمة المرور؟',
    authForgotPasswordDesc: 'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين.',
    authSendResetLink: 'إرسال رابط إعادة التعيين',
    authResetEmailSent: 'تم إرسال بريد إعادة التعيين',
    authResetEmailSentDesc: 'تحقق من صندوق الوارد للحصول على تعليمات إعادة تعيين كلمة المرور.',
    authLoginFailed: 'فشل تسجيل الدخول. يرجى التحقق من بياناتك.',
    authRegisterFailed: 'فشل التسجيل. يرجى المحاولة مرة أخرى.',
    authEmailInUse: 'هذا البريد الإلكتروني مسجل بالفعل.',
    authInvalidEmail: 'عنوان بريد إلكتروني غير صالح.',
    authWeakPassword: 'كلمة المرور ضعيفة جدًا. استخدم 6 أحرف على الأقل.',
    authInvalidCredentials: 'بريد إلكتروني أو كلمة مرور غير صالحة.',
    authTooManyRequests: 'محاولات كثيرة جدًا. يرجى المحاولة لاحقًا.',
    authResetFailed: 'تعذر إرسال بريد إعادة التعيين.',
    authEnterEmail: 'يرجى إدخال عنوان بريدك الإلكتروني.',
    authAccountNotFound: 'الحساب غير موجود. يرجى التسجيل أولاً.',
    passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
    loginWithEmail: 'تسجيل الدخول بالبريد الإلكتروني',
    registerWithEmail: 'التسجيل بالبريد الإلكتروني',
    subTitle: 'اختر خطتك',
    subSubtitle: 'ارتقِ بتجربتك إلى المستوى التالي. أنشئ المحتوى واكسب وتألق.',
    subYearly: 'سنوي',
    subMonthly: 'شهري',
    subDiscount: 'خصم 30%',
    subSavings: 'وفر 30%',
    subBasic: 'الأساسي',
    subPremium: 'بريميوم',
    subForever: '/للأبد',
    subPerMonth: '/شهر',
    subPerYear: '/سنة',
    subRecommended: 'موصى به',
    subEverythingIncluded: 'كل شيء مشمول',
    subCurrentPlan: 'هذه خطتك الحالية',
    subSwitchToFree: 'التبديل إلى المجاني',
    subJoinPremium: 'انضم إلى بريميوم',
    subProcessing: 'جاري المعالجة...',
    subSecurePayment: 'دفع آمن 100%',
    subCancelAnytime: 'الإلغاء في أي وقت',
    subPaymentComplete: 'سيتم تفعيل اشتراكك تلقائيًا عند اكتمال الدفع.',
    subLoginRequired: 'يرجى تسجيل الدخول لإجراء الدفع.',
    subFeatureBasic1: 'إنشاء منشور قياسي',
    subFeatureBasic2: 'عدد محدود من الأحرف',
    subFeatureBasic3: 'تجربة مدعومة بالإعلانات',
    subFeatureBasic4: 'ميزات الملف الشخصي الأساسية',
    subFeatureBasic5: 'القراءة والرد',
    subFeaturePremium1: 'شارة التحقق الزرقاء',
    subFeaturePremium2: 'تجربة خالية من الإعلانات',
    subFeaturePremium3: 'برنامج تحقيق الدخل',
    subFeaturePremium4: 'كتابة مقالات طويلة',
    subFeaturePremium5: 'تنزيل الفيديو 1080p',
    subFeaturePremium6: 'الردود المميزة',
    subFeaturePremium7: 'أيقونات تطبيق مخصصة',
    subFeaturePremium8: 'سمات ملف شخصي متقدمة',
    subFeaturePremium9: 'رسائل مباشرة مشفرة',
    subAllFeatures: 'جميع الميزات',
    subCatExperience: 'تجربة محسنة',
    subCatProfile: 'الملف الشخصي والشارة',
    subCatCreator: 'مركز المبدعين',
    subAds: 'نعم',
    subNoAds: 'لا (بدون إعلانات)',
    subReplyBoost: 'تعزيز الردود',
    subEditPost: 'تعديل المنشور',
    subLongerPosts: 'منشورات أطول',
    subVideoDownload: 'تنزيل الفيديو',
    subBlueBadge: 'الشارة الزرقاء',
    subCustomThemes: 'سمات ملف شخصي مخصصة',
    subNftAvatar: 'صورة ملف NFT',
    subArticles: 'نشر المقالات',
    subMonetization: 'تحقيق الدخل',
    subAdvancedStats: 'إحصائيات مفصلة',
    subCommunity: 'إنشاء مجتمع',
    subFooterText: 'دفع عملات رقمية آمن عبر NOWPayments. هل لديك أسئلة؟ تواصل مع الدعم.'
  }
};

export const localeOptions = [
  { id: 'en' as const, labelKey: 'settingsLanguageEnglish', nativeLabel: 'English' },
  { id: 'tr' as const, labelKey: 'settingsLanguageTurkish', nativeLabel: 'Türkçe' },
  { id: 'ar' as const, labelKey: 'settingsLanguageArabic', nativeLabel: 'العربية' }
];

export const translate = (
  locale: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>
) => {
  const table = translations[locale] || translations.en;
  const template = table[key] || translations.en[key] || key;
  if (!vars) {
    return template;
  }
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    const value = vars[name];
    return value === undefined || value === null ? '' : String(value);
  });
};

export const getLocaleDirection = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr');

export type Translate = (key: TranslationKey, vars?: Record<string, string | number>) => string;