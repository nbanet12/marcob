import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let client;

export function socialAuthConfigured() {
  return Boolean(url && anonKey && !url.includes('YOUR_PROJECT') && !anonKey.includes('your-anon'));
}

export function getSupabase() {
  if (!socialAuthConfigured()) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        storageKey: 'marcob-supabase',
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    });
  }
  return client;
}

export function rememberAuthNext(next) {
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    sessionStorage.setItem('marcob-auth-next', next);
  } else {
    sessionStorage.removeItem('marcob-auth-next');
  }
}

export function takeAuthNext() {
  const next = sessionStorage.getItem('marcob-auth-next') || '';
  sessionStorage.removeItem('marcob-auth-next');
  return next.startsWith('/') && !next.startsWith('//') ? next : '';
}

export async function startOAuth(provider) {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('소셜 로그인이 아직 설정되지 않았습니다. Supabase Providers에서 Kakao/Naver를 켜 주세요.');
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  if (error) throw new Error(error.message || '소셜 로그인에 실패했습니다.');
}
