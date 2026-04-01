import { forwardRef } from 'react';
import styles from './spinner.module.scss';

export interface SpinnerProps {
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Custom color — defaults to var(--color-primary) */
  color?: string;
  className?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ size = 'md', color, className }, ref) => {
    return (
      <span
        ref={ref}
        role="status"
        aria-label="Loading"
        className={[styles.spinner, styles[size], className].filter(Boolean).join(' ')}
        style={color ? { '--spinner-color': color } as React.CSSProperties : undefined}
      >
        <span className={styles.visuallyHidden}>Loading...</span>
      </span>
    );
  },
);

Spinner.displayName = 'Spinner';
