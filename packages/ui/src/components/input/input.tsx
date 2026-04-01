import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import styles from './input.module.scss';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Label text above the input */
  label?: string;
  /** Error message shown below the input */
  error?: string;
  /** Hint text shown below the input (hidden when error is present) */
  hint?: string;
  /** Icon rendered on the left side */
  leftIcon?: ReactNode;
  /** Icon rendered on the right side */
  rightIcon?: ReactNode;
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Makes the input take full container width */
  fullWidth?: boolean;
  className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      size = 'md',
      fullWidth = false,
      className,
      id: idProp,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    const errorId = error ? `${id}-error` : undefined;
    const hintId = hint && !error ? `${id}-hint` : undefined;

    return (
      <div
        className={[
          styles.wrapper,
          fullWidth && styles.fullWidth,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {label && (
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
        )}
        <div
          className={[
            styles.inputWrapper,
            styles[size],
            error && styles.hasError,
            disabled && styles.disabled,
            leftIcon && styles.hasLeftIcon,
            rightIcon && styles.hasRightIcon,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {leftIcon && <span className={styles.iconLeft}>{leftIcon}</span>}
          <input
            ref={ref}
            id={id}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId ?? hintId}
            className={styles.input}
            {...rest}
          />
          {rightIcon && <span className={styles.iconRight}>{rightIcon}</span>}
        </div>
        {error && (
          <p id={errorId} className={styles.error} role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
