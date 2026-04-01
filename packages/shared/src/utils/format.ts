/**
 * Format a date string or Date object into a localized date string.
 */
export function formatDate(
  date: string | Date,
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions,
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  });
}

/**
 * Format a number as currency.
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format bytes into a human-readable file size string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = bytes / Math.pow(k, i);

  return `${size % 1 === 0 ? size : size.toFixed(1)} ${units[i]}`;
}

/**
 * Format a date into a relative time string (e.g. "2 hours ago", "in 3 days").
 */
export function formatRelativeTime(
  date: string | Date,
  locale: string = 'en-US',
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffSeconds = Math.round(diffMs / 1000);
  const absDiff = Math.abs(diffSeconds);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (absDiff < 60) {
    return rtf.format(diffSeconds, 'second');
  }
  if (absDiff < 3600) {
    return rtf.format(Math.round(diffSeconds / 60), 'minute');
  }
  if (absDiff < 86400) {
    return rtf.format(Math.round(diffSeconds / 3600), 'hour');
  }
  if (absDiff < 2592000) {
    return rtf.format(Math.round(diffSeconds / 86400), 'day');
  }
  if (absDiff < 31536000) {
    return rtf.format(Math.round(diffSeconds / 2592000), 'month');
  }
  return rtf.format(Math.round(diffSeconds / 31536000), 'year');
}

/**
 * Truncate a string to a max length, appending "..." if truncated.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}
