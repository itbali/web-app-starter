import { forwardRef, type ImgHTMLAttributes, useState } from 'react';
import styles from './avatar.module.scss';

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  /** Image source URL */
  src?: string;
  /** Alt text for the image */
  alt?: string;
  /** Full name used to generate initials as fallback */
  name?: string;
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** @default 'circle' */
  shape?: 'circle' | 'square';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/** Simple hash to deterministically pick a color for initials */
function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 6;
}

const AVATAR_COLORS = [
  '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2',
];

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt, name, size = 'md', shape = 'circle', className, ...rest }, ref) => {
    const [imgError, setImgError] = useState(false);

    const showImage = src && !imgError;
    const initials = name ? getInitials(name) : null;
    const bgColor = name ? AVATAR_COLORS[getColorIndex(name)] : undefined;

    return (
      <div
        ref={ref}
        className={[
          styles.avatar,
          styles[size],
          styles[shape],
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={!showImage && bgColor ? { backgroundColor: bgColor } : undefined}
        role="img"
        aria-label={alt ?? name ?? 'Avatar'}
      >
        {showImage ? (
          <img
            src={src}
            alt={alt ?? name ?? 'Avatar'}
            className={styles.image}
            onError={() => setImgError(true)}
            {...rest}
          />
        ) : initials ? (
          <span className={styles.initials}>{initials}</span>
        ) : (
          <svg
            className={styles.fallbackIcon}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="7"
              r="4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    );
  },
);

Avatar.displayName = 'Avatar';
