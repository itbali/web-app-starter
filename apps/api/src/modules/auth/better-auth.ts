import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { Auth } from 'better-auth';
import { PrismaClient } from '@prisma/client';
import { getEnv } from '../../config/env.config';

const AUTH_OPTIONS = {
  database: undefined as unknown as ReturnType<typeof prismaAdapter>,
  secret: '',
  baseURL: '',
  basePath: '/api/auth',
  emailAndPassword: { enabled: true as const },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  trustedOrigins: [] as string[],
};

type AuthOptions = typeof AUTH_OPTIONS;
export type AppAuth = Auth<AuthOptions>;

let authInstance: AppAuth | null = null;

export function createBetterAuth(prisma: PrismaClient): AppAuth {
  if (authInstance) return authInstance;

  const env = getEnv();

  authInstance = betterAuth({
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.API_URL,
    basePath: '/api/auth',
    emailAndPassword: {
      enabled: true as const,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24,      // 1 day
    },
    trustedOrigins: [env.WEB_URL],
  }) as AppAuth;

  return authInstance;
}

export function getBetterAuth(): AppAuth {
  if (!authInstance) {
    throw new Error('Better Auth not initialized. Call createBetterAuth first.');
  }
  return authInstance;
}
