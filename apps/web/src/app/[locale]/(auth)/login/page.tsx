'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { getAuthClient } from '@/lib/auth-client';
import { Link, useRouter } from '@/i18n/routing';
import styles from './page.module.scss';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'auth.errors.emailRequired')
    .email('auth.errors.emailInvalid'),
  password: z
    .string()
    .min(1, 'auth.errors.passwordRequired')
    .min(8, 'auth.errors.passwordMin'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const t = useTranslations('auth');
  const tErrors = useTranslations();
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError('');
    try {
      await getAuthClient().signIn.email({
        email: data.email,
        password: data.password,
      });
      router.push('/dashboard');
    } catch {
      setServerError(t('errors.invalidCredentials'));
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('loginTitle')}</h1>
          <p className={styles.subtitle}>{t('loginSubtitle')}</p>
        </div>

        {serverError && (
          <div className={styles.errorBanner}>{serverError}</div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              {t('email')}
            </label>
            <div className={styles.inputWrapper}>
              <Mail className={styles.inputIcon} size={18} />
              <input
                id="email"
                type="email"
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                placeholder="you@example.com"
                autoComplete="email"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className={styles.error}>
                {tErrors(errors.email.message as string)}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor="password">
                {t('password')}
              </label>
              <Link href="/forgot-password" className={styles.forgotLink}>
                {t('forgotPassword')}
              </Link>
            </div>
            <div className={styles.inputWrapper}>
              <Lock className={styles.inputIcon} size={18} />
              <input
                id="password"
                type="password"
                className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                placeholder="********"
                autoComplete="current-password"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <p className={styles.error}>
                {tErrors(errors.password.message as string)}
              </p>
            )}
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className={styles.spinner} size={18} />
            ) : null}
            {t('login')}
          </button>
        </form>

        <p className={styles.switchText}>
          {t('noAccount')}{' '}
          <Link href="/register" className={styles.switchLink}>
            {t('register')}
          </Link>
        </p>
      </div>
    </div>
  );
}
