import { forwardRef, type InputHTMLAttributes, useEffect, useRef, useId } from 'react';
import styles from './checkbox.module.scss';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Label text next to the checkbox */
  label?: string;
  /** Error message shown below */
  error?: string;
  /** Indeterminate state (partially checked) */
  indeterminate?: boolean;
  className?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, indeterminate = false, className, id: idProp, disabled, ...rest }, ref) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    const internalRef = useRef<HTMLInputElement>(null);

    // Handle indeterminate state (can only be set via JS)
    useEffect(() => {
      const input = internalRef.current;
      if (input) {
        input.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    return (
      <div
        className={[styles.wrapper, disabled && styles.disabled, className]
          .filter(Boolean)
          .join(' ')}
      >
        <label className={styles.label} htmlFor={id}>
          <span className={[styles.checkboxWrapper, error && styles.hasError].filter(Boolean).join(' ')}>
            <input
              ref={(node) => {
                (internalRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
              }}
              type="checkbox"
              id={id}
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              className={styles.input}
              {...rest}
            />
            <span className={styles.checkmark} aria-hidden="true">
              {indeterminate ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2.5 6H9.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2.5 6L5 8.5L9.5 3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
          </span>
          {label && <span className={styles.labelText}>{label}</span>}
        </label>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
