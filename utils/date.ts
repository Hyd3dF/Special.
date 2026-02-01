import type { Locale, Translate } from '../i18n';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const parseTimestamp = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const raw = value.trim();
  if (!raw) {
    return null;
  }

  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(raw);
  const normalized = raw.replace(' ', 'T');

  if (hasTimezone) {
    const dateWithZone = new Date(normalized);
    if (!Number.isNaN(dateWithZone.getTime())) {
      return dateWithZone;
    }
  }

  const match = normalized.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/
  );
  if (match) {
    const [, year, month, day, hour = '0', minute = '0', second = '0', millisecond = '0'] = match;
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
      Number(millisecond.padEnd(3, '0'))
    );
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  const fallback = new Date(raw);
  if (!Number.isNaN(fallback.getTime())) {
    return fallback;
  }

  return null;
};

const formatTimestamp = (value: string | null | undefined, locale: Locale, t: Translate) => {
  const date = parseTimestamp(value);
  if (!date) {
    return t('timeJustNow');
  }

  return date.toLocaleString(locale);
};

const formatRelativeTime = (value: string | null | undefined, now: number, t: Translate) => {
  if (!value) {
    return t('timeJustNow');
  }

  const date = parseTimestamp(value);
  if (!date) {
    return t('timeJustNow');
  }

  const diffMs = Math.max(0, now - date.getTime());

  if (diffMs < MINUTE_MS) {
    return t('timeJustNow');
  }

  if (diffMs < HOUR_MS) {
    const minutes = Math.max(1, Math.floor(diffMs / MINUTE_MS));
    return t(minutes === 1 ? 'timeMinuteAgo' : 'timeMinutesAgo', { count: minutes });
  }

  if (diffMs < DAY_MS) {
    const hours = Math.max(1, Math.floor(diffMs / HOUR_MS));
    return t(hours === 1 ? 'timeHourAgo' : 'timeHoursAgo', { count: hours });
  }

  const days = Math.max(1, Math.floor(diffMs / DAY_MS));
  return t(days === 1 ? 'timeDayAgo' : 'timeDaysAgo', { count: days });
};

export { formatTimestamp, formatRelativeTime, parseTimestamp };
