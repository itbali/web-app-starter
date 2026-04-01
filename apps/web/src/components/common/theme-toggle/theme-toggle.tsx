'use client';

import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '@/stores/use-theme-store';
import styles from './theme-toggle.module.scss';

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <button
      className={styles.toggle}
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
    >
      <span className={styles.iconWrapper}>
        {theme === 'light' ? (
          <Moon className={styles.icon} size={18} />
        ) : (
          <Sun className={styles.icon} size={18} />
        )}
      </span>
    </button>
  );
}
