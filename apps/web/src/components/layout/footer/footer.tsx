'use client';

import { useTranslations } from 'next-intl';
import styles from './footer.module.scss';

export function Footer() {
  const t = useTranslations('common');
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copyright}>
          &copy; {year} {t('appName')}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
