import { useEffect, useState } from 'react';
import { apiSocialProviders, socialLoginUrl } from '../api/authApi';

export default function SocialLoginButtons({ rememberMe = false }) {
  const [providers, setProviders] = useState({});
  useEffect(() => {
    let active = true;
    apiSocialProviders().then((data) => { if (active) setProviders(data); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const next = new URLSearchParams(window.location.search).get('next') || '/account';
  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 20 }} aria-label="소셜 로그인">
      {[['naver', '네이버로 계속하기', '#03c75a', '#fff'], ['kakao', '카카오로 계속하기', '#fee500', '#191919']].map(([id, label, background, color]) => (
        <button key={id} type="button" className="btn" disabled={!providers[id]}
          title={providers[id] ? label : '로그인 서비스 준비 중'}
          style={{ background, color, border: 0, opacity: providers[id] ? 1 : 0.55 }}
          onClick={() => { window.location.assign(socialLoginUrl(id, { rememberMe, next })); }}>
          {label}{providers[id] ? '' : ' · 준비 중'}
        </button>
      ))}
    </div>
  );
}
