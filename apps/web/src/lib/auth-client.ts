import { createAuthClient } from 'better-auth/react';

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:4000',
});

export type AuthClient = typeof authClient;

export function getAuthClient(): AuthClient {
  return authClient;
}
