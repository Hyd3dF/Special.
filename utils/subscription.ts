import type { NocoUser } from '../nocodb';

export type SubscriptionCycle = 'monthly' | 'yearly';

export type PremiumSubscriptionInfo = {
  isActive: boolean;
  cycle: SubscriptionCycle | null;
  expiresAt: number | null;
};

const normalizeLowerValue = (value: unknown) => String(value || '').trim().toLowerCase();

const parseBooleanValue = (value: unknown) => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value > 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }
  return false;
};

const parseTimestampValue = (value: unknown) => {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.getTime();
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
};

const getSubscriptionEndMs = (user: NocoUser) => (
  parseTimestampValue(
    user.subscription_expires
    ?? user.subscriptionExpires
    ?? user.subscription_end_date
    ?? user.subscriptionEndDate
    ?? user.premium_end_date
    ?? user.premiumEndDate
    ?? user.premium_end
    ?? user.premiumEnd
  )
);

const getSubscriptionStartMs = (user: NocoUser) => (
  parseTimestampValue(
    user.last_payment_date
    ?? user.lastPaymentDate
    ?? user.subscription_start_date
    ?? user.subscriptionStartDate
    ?? user.premium_start_date
    ?? user.premiumStartDate
    ?? user.premium_start
    ?? user.premiumStart
  )
);

const isPremiumActive = (user: NocoUser) => {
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
  const expiresAt = getSubscriptionEndMs(user);
  if (typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
    if (expiresAt <= Date.now()) {
      return false;
    }
  }
  return true;
};

export const getPremiumSubscriptionInfo = (user: NocoUser | null): PremiumSubscriptionInfo => {
  if (!user) {
    return { isActive: false, cycle: null, expiresAt: null };
  }

  const isActive = isPremiumActive(user);
  if (!isActive) {
    return { isActive: false, cycle: null, expiresAt: null };
  }

  const expiresAt = getSubscriptionEndMs(user);
  const startAt = getSubscriptionStartMs(user);
  let cycle: SubscriptionCycle | null = null;

  if (typeof startAt === 'number' && Number.isFinite(startAt) && typeof expiresAt === 'number' && Number.isFinite(expiresAt)) {
    const diffDays = Math.round((expiresAt - startAt) / (1000 * 60 * 60 * 24));
    if (diffDays >= 300) {
      cycle = 'yearly';
    } else if (diffDays >= 25) {
      cycle = 'monthly';
    }
  }

  return {
    isActive: true,
    cycle,
    expiresAt: typeof expiresAt === 'number' && Number.isFinite(expiresAt) ? expiresAt : null
  };
};
