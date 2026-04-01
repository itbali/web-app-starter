'use client';

import { useTranslations } from 'next-intl';
import { Menu } from 'lucide-react';
import { ThemeToggle } from '@/components/common/theme-toggle/theme-toggle';
import { LocaleSwitcher } from '@/components/common/locale-switcher/locale-switcher';
import { Link } from '@/i18n/routing';
import styles from './header.module.scss';

interface HeaderProps {
  onMenuToggle?: () => void;
  showMenuButton?: boolean;
}

export function Header({ onMenuToggle, showMenuButton = false }: HeaderProps) {
  const t = useTranslations('common');

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.left}>
          {showMenuButton && (
            <button
              className={styles.menuButton}
              onClick={onMenuToggle}
              aria-label="Toggle menu"
            >
              <Menu size={20} />
            </button>
          )}
          <Link href="/" className={styles.logo}>
            {t('appName')}
          </Link>
        </div>

        <div className={styles.right}>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
