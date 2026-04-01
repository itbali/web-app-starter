import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Spinner } from '../spinner';
import styles from './button.module.scss';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** @default 'primary' */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Shows a spinner and disables click */
  loading?: boolean;
  /** Makes the button take full container width */
  fullWidth?: boolean;
  /** Icon element rendered before children */
  leftIcon?: ReactNode;
  /** Icon element rendered after children */
  rightIcon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      fullWidth = false,
      leftIcon,
      rightIcon,
      children,
      className,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    const spinnerSize = size === 'lg' ? 'md' : 'sm';

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        className={[
          styles.button,
          styles[variant],
          styles[size],
          fullWidth && styles.fullWidth,
          loading && styles.loading,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {loading && (
          <span className={styles.spinnerWrapper}>
            <Spinner size={spinnerSize} color="currentColor" />
          </span>
        )}
        <span className={[styles.content, loading && styles.hidden].filter(Boolean).join(' ')}>
          {leftIcon && <span className={styles.icon}>{leftIcon}</span>}
          {children && <span>{children}</span>}
          {rightIcon && <span className={styles.icon}>{rightIcon}</span>}
        </span>
      </button>
    );
  },
);

Button.displayName = 'Button';
