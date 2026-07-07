import type { User } from '@supabase/supabase-js';
import { env } from './env';

export const LOCAL_AUTH_ENABLED = env('LOCAL_AUTH_ENABLED') !== 'false';

export const LOCAL_USER_ID =
  env('LOCAL_USER_ID') || '00000000-0000-4000-8000-000000000001';

export const LOCAL_USER_EMAIL = env('LOCAL_USER_EMAIL') || 'local@cadai.dev';

export const LOCAL_USER_NAME = env('LOCAL_USER_NAME') || 'Local User';

export function localUser(): User {
  return {
    id: LOCAL_USER_ID,
    email: LOCAL_USER_EMAIL,
    user_metadata: { full_name: LOCAL_USER_NAME },
    app_metadata: {},
    aud: 'authenticated',
    created_at: new Date(0).toISOString(),
  } as User;
}
