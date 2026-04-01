import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import styles from './card.module.scss';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** @default 'default' */
  variant?: 'default' | 'bordered' | 'elevated';
  /** @default 'md' */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Optional header section */
  header?: ReactNode;
  /** Optional footer section */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', padding = 'md', header, footer, children, className, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={[
          styles.card,
          styles[`variant-${variant}`],
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {header && <div className={styles.header}>{header}</div>}
        <div className={[styles.body, styles[`padding-${padding}`]].filter(Boolean).join(' ')}>
          {children}
        </div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    );
  },
);

Card.displayName = 'Card';
