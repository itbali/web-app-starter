import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Zap, Shield, Globe } from 'lucide-react';
import { Link } from '@/i18n/routing';
import styles from './page.module.scss';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations('landing');

  const features = [
    {
      icon: <Zap size={32} />,
      title: t('features.fast.title'),
      description: t('features.fast.description'),
    },
    {
      icon: <Shield size={32} />,
      title: t('features.secure.title'),
      description: t('features.secure.description'),
    },
    {
      icon: <Globe size={32} />,
      title: t('features.i18n.title'),
      description: t('features.i18n.description'),
    },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>{t('hero.title')}</h1>
          <p className={styles.heroSubtitle}>{t('hero.subtitle')}</p>
          <div className={styles.heroCta}>
            <Link href="/register" className={styles.ctaPrimary}>
              {t('hero.cta')}
            </Link>
            <a href="#features" className={styles.ctaSecondary}>
              {t('hero.ctaSecondary')}
            </a>
          </div>
        </div>
      </section>

      <section id="features" className={styles.features}>
        <h2 className={styles.featuresTitle}>{t('features.title')}</h2>
        <div className={styles.featuresGrid}>
          {features.map((feature, index) => (
            <div key={index} className={styles.featureCard}>
              <div className={styles.featureIcon}>{feature.icon}</div>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDescription}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
