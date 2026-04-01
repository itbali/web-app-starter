'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, User, Loader2 } from 'lucide-react';
import { getAuthClient } from '@/lib/auth-client';
import { Link, useRouter } from '@/i18n/routing';
import styles from './page.module.scss';

const registerSchema = z
  .object({
    name: z.string().min(1, 'auth.errors.nameRequired'),
    email: z
      .string()
      .min(1, 'auth.errors.emailRequired')
      .email('auth.errors.emailInvalid'),
    password: z
      .string()
      .min(1, 'auth.errors.passwordRequired')
      .min(8, 'auth.errors.passwordMin'),
    confirmPassword: z.string().min(1, 'auth.errors.passwordRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errors.passwordMismatch',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const t = useTranslations('auth');
  const tErrors = useTranslations();
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError('');
    try {
      await getAuthClient().signUp.email({
        name: data.name,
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
          <h1 className={styles.title}>{t('registerTitle')}</h1>
          <p className={styles.subtitle}>{t('registerSubtitle')}</p>
        </div>

        {serverError && (
          <div className={styles.errorBanner}>{serverError}</div>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="name">
              {t('name')}
            </label>
            <div className={styles.inputWrapper}>
              <User className={styles.inputIcon} size={18} />
              <input
                id="name"
                type="text"
                className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                placeholder="John Doe"
                autoComplete="name"
                {...register('name')}
              />
            </div>
            {errors.name && (
              <p className={styles.error}>
                {tErrors(errors.name.message as string)}
              </p>
            )}
          </div>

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
            <label className={styles.label} htmlFor="password">
              {t('password')}
            </label>
            <div className={styles.inputWrapper}>
              <Lock className={styles.inputIcon} size={18} />
              <input
                id="password"
                type="password"
                className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                placeholder="********"
                autoComplete="new-password"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <p className={styles.error}>
                {tErrors(errors.password.message as string)}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="confirmPassword">
              {t('confirmPassword')}
            </label>
            <div className={styles.inputWrapper}>
              <Lock className={styles.inputIcon} size={18} />
              <input
                id="confirmPassword"
                type="password"
                className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                placeholder="********"
                autoComplete="new-password"
                {...register('confirmPassword')}
              />
            </div>
            {errors.confirmPassword && (
              <p className={styles.error}>
                {tErrors(errors.confirmPassword.message as string)}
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
            {t('register')}
          </button>
        </form>

        <p className={styles.switchText}>
          {t('hasAccount')}{' '}
          <Link href="/login" className={styles.switchLink}>
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
