import { Post } from '../types';
import { parseTimestamp } from './date';

export const PREMIUM_VISIBILITY_WEIGHT = 4;

export const getPostCreatedAtMs = (post: Post) => {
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

export const mergeWithPremiumPriority = <T,>(premiumPosts: T[], standardPosts: T[], premiumWeight: number) => {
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

export const applyPremiumFeedBoost = (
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
