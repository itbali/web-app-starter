import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import styles from './toggle.module.scss';

export interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Label text next to the toggle */
  label?: string;
  /** @default 'md' */
  size?: 'sm' | 'md';
  className?: string;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ label, size = 'md', className, id: idProp, disabled, ...rest }, ref) => {
    const autoId = useId();
    const id = idProp ?? autoId;

    return (
      <label
        htmlFor={id}
        className={[
          styles.wrapper,
          styles[size],
          disabled && styles.disabled,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className={styles.toggleWrapper}>
          <input
            ref={ref}
            type="checkbox"
            id={id}
            role="switch"
            disabled={disabled}
            className={styles.input}
            {...rest}
          />
          <span className={styles.track}>
            <span className={styles.thumb} />
          </span>
        </span>
        {label && <span className={styles.label}>{label}</span>}
      </label>
    );
  },
);

Toggle.displayName = 'Toggle';
