import { useEffect, useState } from 'react';
import { Footer, navigate } from '../components';
import { useAuth } from '../context/Auth';
import { getSupabase, takeAuthNext } from '../lib/supabase';

function needsConsents(user) {
  return !user?.agreedTermsAt || !user?.agreedPrivacyAt || !user?.agreedThirdPartyAt;
}

export default function AuthCallback() {
  const { applySession } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = getSupabase();
      if (!supabase) {
        setError('소셜 로그인이 설정되지 않았습니다.');
        return;
      }
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const token = data.session?.access_token;
        if (!token) throw new Error('로그인 세션을 받지 못했습니다.');
        const me = await applySession(token);
        if (cancelled) return;
        const next = takeAuthNext();
        if (needsConsents(me)) {
          navigate('/account/consents');
          return;
        }
        navigate(next || '/account');
      } catch (err) {
        if (!cancelled) setError(err.message || '소셜 로그인에 실패했습니다.');
      }
    })();
    return () => { cancelled = true; };
  }, [applySession]);

  return (
    <main className="page-enter auth-page auth-page--split">
      <section className="auth-page__inner auth-page__inner--split auth-page__inner--center">
        {error ? (
          <>
            <p className="auth-form__banner" role="alert">{error}</p>
            <button type="button" className="btn dark" onClick={() => navigate('/login')}>
              Sign in <span className="arr">→</span>
            </button>
          </>
        ) : (
          <p className="eyebrow">Signing in…</p>
        )}
      </section>
      <Footer />
    </main>
  );
}
