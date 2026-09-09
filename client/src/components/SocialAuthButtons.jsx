import { useState } from 'react';
import { rememberAuthNext, socialAuthConfigured, startOAuth } from '../lib/supabase';

function safeNextPath() {
  const raw = new URLSearchParams(window.location.search).get('next') || '';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '';
  return raw;
}

export default function SocialAuthButtons({ nextPath, onError }) {
  const [busy, setBusy] = useState('');

  if (!socialAuthConfigured()) return null;

  const start = async (provider) => {
    setBusy(provider);
    onError?.('');
    rememberAuthNext(nextPath || safeNextPath());
    try {
      await startOAuth(provider);
    } catch (err) {
      onError?.(err.message || '소셜 로그인에 실패했습니다.');
      setBusy('');
    }
  };

  return (
    <div className="auth-social">
      <div className="auth-social__rule"><span>or continue with</span></div>
      <button type="button" className="btn ghost auth-social__btn" disabled={!!busy} onClick={() => start('kakao')}>
        {busy === 'kakao' ? 'Connecting…' : 'Kakao'}
      </button>
      <button type="button" className="btn ghost auth-social__btn" disabled={!!busy} onClick={() => start('naver')}>
        {busy === 'naver' ? 'Connecting…' : 'Naver'}
      </button>
    </div>
  );
}
