'use client';

import { useTranslations } from 'next-intl';
import { Users, FolderKanban, CheckCircle2, DollarSign, Activity } from 'lucide-react';
import styles from './page.module.scss';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  change?: string;
  positive?: boolean;
}

function StatCard({ icon, label, value, change, positive }: StatCardProps) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statIcon}>{icon}</div>
      <div className={styles.statInfo}>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value}</p>
        {change && (
          <p
            className={`${styles.statChange} ${
              positive ? styles.positive : styles.negative
            }`}
          >
            {positive ? '+' : ''}
            {change}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const t = useTranslations('dashboard');

  const stats: StatCardProps[] = [
    {
      icon: <Users size={24} />,
      label: t('stats.totalUsers'),
      value: '2,847',
      change: '12%',
      positive: true,
    },
    {
      icon: <FolderKanban size={24} />,
      label: t('stats.activeProjects'),
      value: '24',
      change: '3%',
      positive: true,
    },
    {
      icon: <CheckCircle2 size={24} />,
      label: t('stats.completedTasks'),
      value: '1,432',
      change: '8%',
      positive: true,
    },
    {
      icon: <DollarSign size={24} />,
      label: t('stats.revenue'),
      value: '$48,290',
      change: '2%',
      positive: false,
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{t('title')}</h1>
        <p className={styles.pageSubtitle}>{t('overview')}</p>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('recentActivity')}</h2>
        <div className={styles.activityCard}>
          <div className={styles.activityPlaceholder}>
            <Activity size={40} className={styles.activityIcon} />
            <p className={styles.activityText}>
              Activity feed will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
