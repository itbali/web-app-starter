'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  User,
  LogOut,
  X,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { getAuthClient } from '@/lib/auth-client';
import styles from './sidebar.module.scss';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();

  const navItems: NavItem[] = [
    {
      href: '/dashboard',
      label: t('dashboard'),
      icon: <LayoutDashboard size={20} />,
    },
    {
      href: '/dashboard/settings',
      label: t('settings'),
      icon: <Settings size={20} />,
    },
    {
      href: '/dashboard/profile',
      label: t('profile'),
      icon: <User size={20} />,
    },
  ];

  const handleLogout = async () => {
    await getAuthClient().signOut();
  };

  const isActive = (href: string) => {
    return pathname.includes(href);
  };

  return (
    <>
      {isOpen && (
        <div className={styles.overlay} onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className={styles.top}>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav}>
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navItem} ${
                    isActive(item.href) ? styles.active : ''
                  }`}
                  onClick={onClose}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.bottom}>
          <button className={styles.logoutButton} onClick={handleLogout}>
            <LogOut size={20} />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
