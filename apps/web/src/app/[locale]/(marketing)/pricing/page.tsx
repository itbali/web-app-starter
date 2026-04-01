'use client';

import { useState, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { createStripeCheckout, createYooKassaPayment, getPaymentProvider } from '@/lib/payments';
import styles from './page.module.scss';

interface Plan {
  id: string;
  nameKey: string;
  descriptionKey: string;
  featureKeys: string[];
  monthlyPrice: number;
  yearlyPrice: number;
  stripePriceIdMonthly: string;
  stripePriceIdYearly: string;
  isPopular: boolean;
  isFree: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'free',
    nameKey: 'free.name',
    descriptionKey: 'free.description',
    featureKeys: [
      'free.features.feature1',
      'free.features.feature2',
      'free.features.feature3',
    ],
    monthlyPrice: 0,
    yearlyPrice: 0,
    stripePriceIdMonthly: '',
    stripePriceIdYearly: '',
    isPopular: false,
    isFree: true,
  },
  {
    id: 'pro',
    nameKey: 'pro.name',
    descriptionKey: 'pro.description',
    featureKeys: [
      'pro.features.feature1',
      'pro.features.feature2',
      'pro.features.feature3',
      'pro.features.feature4',
      'pro.features.feature5',
    ],
    monthlyPrice: 19,
    yearlyPrice: 190,
    stripePriceIdMonthly: 'price_pro_monthly',
    stripePriceIdYearly: 'price_pro_yearly',
    isPopular: true,
    isFree: false,
  },
  {
    id: 'enterprise',
    nameKey: 'enterprise.name',
    descriptionKey: 'enterprise.description',
    featureKeys: [
      'enterprise.features.feature1',
      'enterprise.features.feature2',
      'enterprise.features.feature3',
      'enterprise.features.feature4',
      'enterprise.features.feature5',
      'enterprise.features.feature6',
    ],
    monthlyPrice: 49,
    yearlyPrice: 490,
    stripePriceIdMonthly: 'price_enterprise_monthly',
    stripePriceIdYearly: 'price_enterprise_yearly',
    isPopular: false,
    isFree: false,
  },
];

export default function PricingPage() {
  const t = useTranslations('pricing');
  const locale = useLocale();
  const [isYearly, setIsYearly] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const provider = getPaymentProvider(locale);
  const currency = provider === 'yookassa' ? 'RUB' : 'USD';
  const currencySymbol = provider === 'yookassa' ? '\u20BD' : '$';
  const multiplier = provider === 'yookassa' ? 90 : 1;

  const handleChoosePlan = useCallback(
    async (plan: Plan) => {
      if (plan.isFree) {
        window.location.href = `/${locale}/register`;
        return;
      }

      setLoadingPlan(plan.id);

      try {
        const baseUrl = window.location.origin;
        const successUrl = `${baseUrl}/${locale}/dashboard?payment=success`;
        const cancelUrl = `${baseUrl}/${locale}/pricing?payment=canceled`;

        if (provider === 'stripe') {
          const priceId = isYearly
            ? plan.stripePriceIdYearly
            : plan.stripePriceIdMonthly;
          const checkoutUrl = await createStripeCheckout(
            priceId,
            successUrl,
            cancelUrl,
          );
          window.location.href = checkoutUrl;
        } else {
          const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
          const paymentUrl = await createYooKassaPayment({
            amount: price * multiplier,
            currency,
            description: `${plan.id} plan — ${isYearly ? 'yearly' : 'monthly'}`,
            returnUrl: successUrl,
          });
          window.location.href = paymentUrl;
        }
      } catch (error) {
        console.error('Payment error:', error);
      } finally {
        setLoadingPlan(null);
      }
    },
    [locale, provider, isYearly, currency, multiplier],
  );

  const getPrice = (plan: Plan): number => {
    const base = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    return base * multiplier;
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('title')}</h1>
        <p className={styles.subtitle}>{t('subtitle')}</p>
      </div>

      <div className={styles.toggle}>
        <span
          className={`${styles.toggleLabel} ${!isYearly ? styles.toggleLabelActive : ''}`}
          onClick={() => setIsYearly(false)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setIsYearly(false)}
        >
          {t('monthly')}
        </span>
        <button
          type="button"
          className={`${styles.toggleSwitch} ${isYearly ? styles.toggleSwitchActive : ''}`}
          onClick={() => setIsYearly(!isYearly)}
          aria-label={t('toggleBilling')}
        />
        <span
          className={`${styles.toggleLabel} ${isYearly ? styles.toggleLabelActive : ''}`}
          onClick={() => setIsYearly(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setIsYearly(true)}
        >
          {t('yearly')}
        </span>
        <span className={styles.saveBadge}>{t('saveYearly')}</span>
      </div>

      <div className={styles.plans}>
        {PLANS.map((plan) => {
          const price = getPrice(plan);
          const isLoading = loadingPlan === plan.id;

          return (
            <div
              key={plan.id}
              className={`${styles.card} ${plan.isPopular ? styles.cardPopular : ''}`}
            >
              {plan.isPopular && (
                <span className={styles.popularBadge}>{t('popular')}</span>
              )}

              <h3 className={styles.cardName}>{t(`plans.${plan.nameKey}`)}</h3>
              <p className={styles.cardDescription}>
                {t(`plans.${plan.descriptionKey}`)}
              </p>

              <div className={styles.priceRow}>
                <span className={styles.priceAmount}>
                  {plan.isFree ? t('free') : `${currencySymbol}${price}`}
                </span>
                {!plan.isFree && (
                  <>
                    <span className={styles.pricePeriod}>
                      / {isYearly ? t('year') : t('month')}
                    </span>
                  </>
                )}
              </div>

              <div className={styles.features}>
                {plan.featureKeys.map((featureKey) => (
                  <div key={featureKey} className={styles.feature}>
                    <Check className={styles.featureIcon} />
                    <span>{t(`plans.${featureKey}`)}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={`${styles.ctaButton} ${plan.isPopular ? styles.ctaButtonPrimary : ''}`}
                onClick={() => handleChoosePlan(plan)}
                disabled={isLoading}
              >
                {isLoading
                  ? t('processing')
                  : plan.isFree
                    ? t('getStarted')
                    : t('choosePlan')}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
