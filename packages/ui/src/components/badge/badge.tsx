import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import styles from './badge.module.scss';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** @default 'default' */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  /** @default 'md' */
  size?: 'sm' | 'md';
  /** Show a small dot indicator instead of / in addition to text */
  dot?: boolean;
  children?: ReactNode;
  className?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'default', size = 'md', dot = false, children, className, ...rest }, ref) => {
    return (
      <span
        ref={ref}
        className={[
          styles.badge,
          styles[`variant-${variant}`],
          styles[size],
          dot && styles.dot,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {dot && <span className={styles.dotIndicator} aria-hidden="true" />}
        {children}
      </span>
    );
  },
);

Badge.displayName = 'Badge';
