import type { Session, User } from '@supabase/supabase-js';
import type { BillingStatus } from '@/contexts/AuthContext';

export const LOCAL_AUTH_ENABLED =
  import.meta.env.VITE_LOCAL_AUTH_ENABLED !== 'false';

export const LOCAL_USER_ID =
  import.meta.env.VITE_LOCAL_USER_ID ?? '00000000-0000-4000-8000-000000000001';

export const LOCAL_USER_EMAIL =
  import.meta.env.VITE_LOCAL_USER_EMAIL ?? 'local@cadai.dev';

export const LOCAL_USER_NAME =
  import.meta.env.VITE_LOCAL_USER_NAME ?? 'Local User';

export const LOCAL_USER = {
  id: LOCAL_USER_ID,
  email: LOCAL_USER_EMAIL,
  user_metadata: {
    full_name: LOCAL_USER_NAME,
  },
  app_metadata: {},
  aud: 'authenticated',
  created_at: new Date(0).toISOString(),
} as User;

export const LOCAL_SESSION = {
  access_token: 'local-auth-token',
  refresh_token: 'local-refresh-token',
  expires_in: 60 * 60 * 24 * 365,
  expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
  token_type: 'bearer',
  user: LOCAL_USER,
} as Session;

export const LOCAL_BILLING_STATUS: BillingStatus = {
  user: { hasTrialed: true },
  subscription: {
    level: 'max',
    status: 'active',
    currentPeriodEnd: new Date(
      Date.now() + 365 * 24 * 60 * 60 * 1000,
    ).toISOString(),
  },
  tokens: {
    free: 1_000_000,
    subscription: 1_000_000,
    purchased: 1_000_000,
    total: 3_000_000,
  },
};
