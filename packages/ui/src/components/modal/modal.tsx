import {
  forwardRef,
  type ReactNode,
  useEffect,
  useRef,
  useCallback,
  useState,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './modal.module.scss';

export interface ModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Called when the modal requests to be closed */
  onClose: () => void;
  /** Optional title rendered in the header */
  title?: string;
  /** Modal body content */
  children?: ReactNode;
  /** Optional footer content (e.g. action buttons) */
  footer?: ReactNode;
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg' | 'full';
  /** Close when clicking the overlay @default true */
  closeOnOverlay?: boolean;
  /** Close when pressing Escape @default true */
  closeOnEscape?: boolean;
  className?: string;
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      children,
      footer,
      size = 'md',
      closeOnOverlay = true,
      closeOnEscape = true,
      className,
    },
    ref,
  ) => {
    const [visible, setVisible] = useState(false);
    const [animating, setAnimating] = useState(false);
    const dialogRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<Element | null>(null);

    // Handle open/close with animation
    useEffect(() => {
      if (isOpen) {
        previousActiveElement.current = document.activeElement;
        setVisible(true);
        // Force reflow then animate in
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setAnimating(true);
          });
        });
      } else {
        setAnimating(false);
        const timer = setTimeout(() => {
          setVisible(false);
          // Restore focus
          if (previousActiveElement.current instanceof HTMLElement) {
            previousActiveElement.current.focus();
          }
        }, 200); // match CSS transition duration
        return () => clearTimeout(timer);
      }
    }, [isOpen]);

    // Scroll lock
    useEffect(() => {
      if (visible) {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = originalOverflow;
        };
      }
    }, [visible]);

    // Focus trap
    useEffect(() => {
      if (!visible) return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      // Focus first focusable element
      const focusableSelector =
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const firstFocusable = dialog.querySelector<HTMLElement>(focusableSelector);
      firstFocusable?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && closeOnEscape) {
          e.stopPropagation();
          onClose();
          return;
        }

        if (e.key === 'Tab') {
          const focusable = dialog.querySelectorAll<HTMLElement>(focusableSelector);
          if (focusable.length === 0) {
            e.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === first) {
              e.preventDefault();
              last.focus();
            }
          } else {
            if (document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [visible, closeOnEscape, onClose]);

    const handleOverlayClick = useCallback(
      (e: MouseEvent) => {
        if (closeOnOverlay && e.target === e.currentTarget) {
          onClose();
        }
      },
      [closeOnOverlay, onClose],
    );

    if (!visible) return null;

    return createPortal(
      <div
        className={[styles.overlay, animating && styles.overlayVisible].filter(Boolean).join(' ')}
        onClick={handleOverlayClick}
        aria-hidden="true"
      >
        <div
          ref={(node) => {
            (dialogRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
          }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={[
            styles.modal,
            styles[`size-${size}`],
            animating && styles.modalVisible,
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {title && (
            <div className={styles.header}>
              <h2 className={styles.title}>{title}</h2>
              <button
                type="button"
                className={styles.closeButton}
                onClick={onClose}
                aria-label="Close"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M15 5L5 15M5 5L15 15"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          )}
          <div className={styles.body}>{children}</div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </div>,
      document.body,
    );
  },
);

Modal.displayName = 'Modal';
