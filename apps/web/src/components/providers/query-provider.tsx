'use client';

import { type ReactNode } from 'react';

// Placeholder for react-query integration.
// When adding @tanstack/react-query, wrap children with QueryClientProvider here.

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  return <>{children}</>;
}
