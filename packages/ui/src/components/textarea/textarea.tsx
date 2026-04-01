import { forwardRef, type TextareaHTMLAttributes, useId } from 'react';
import styles from './textarea.module.scss';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children'> {
  /** Label text above the textarea */
  label?: string;
  /** Error message shown below the textarea */
  error?: string;
  /** Hint text shown below the textarea (hidden when error is present) */
  hint?: string;
  /** Number of visible text rows @default 4 */
  rows?: number;
  /** Resize behaviour @default 'vertical' */
  resize?: 'none' | 'vertical' | 'both';
  /** Makes the textarea take full container width */
  fullWidth?: boolean;
  className?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      rows = 4,
      resize = 'vertical',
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
        className={[styles.wrapper, fullWidth && styles.fullWidth, className]
          .filter(Boolean)
          .join(' ')}
      >
        {label && (
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId ?? hintId}
          className={[
            styles.textarea,
            styles[`resize-${resize}`],
            error && styles.hasError,
            disabled && styles.disabled,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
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

Textarea.displayName = 'Textarea';
