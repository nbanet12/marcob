import { useEffect, useState } from 'react';
import { apiSocialProviders, socialLoginUrl } from '../api/authApi';

function GoogleMark() {
  return (
    <svg className="google-login__mark" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.2l6.3 5.3C37.4 38.3 44 33 44 24c0-1.3-.1-2.7-.4-3.5z" />
    </svg>
  );
}

function NaverMark() {
  return (
    <svg className="naver-login__mark" viewBox="0 0 20 20" aria-hidden="true">
      <path fill="#fff" d="M13.6 10.6 7.2 2.5H3.8v15h3.4V9.4l6.4 8.1h3.4v-15h-3.4v7.6z" />
    </svg>
  );
}

export default function SocialLoginButtons({ rememberMe = false }) {
  const [providers, setProviders] = useState({});
  useEffect(() => {
    let active = true;
    apiSocialProviders().then((data) => { if (active) setProviders(data); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const next = new URLSearchParams(window.location.search).get('next') || '/account';
  const start = (id) => window.location.assign(socialLoginUrl(id, { rememberMe, next }));
  return (
    <div className="social-login" aria-label="소셜 로그인">
      <button
        type="button"
        className="naver-login"
        disabled={!providers.naver}
        title={providers.naver ? '네이버 로그인' : '로그인 서비스 준비 중'}
        onClick={() => start('naver')}
      >
        <NaverMark />
        네이버 로그인
      </button>
      <button
        type="button"
        className="google-login"
        disabled={!providers.google}
        title={providers.google ? 'Google로 로그인' : '로그인 서비스 준비 중'}
        onClick={() => start('google')}
      >
        <GoogleMark />
        Google로 로그인
      </button>
      {/* 카카오 로그인은 잠시 숨김
      <button
        type="button"
        className="btn kakao-login"
        disabled={!providers.kakao}
        title={providers.kakao ? '카카오로 계속하기' : '로그인 서비스 준비 중'}
        onClick={() => start('kakao')}
      >
        카카오로 계속하기{providers.kakao ? '' : ' · 준비 중'}
      </button>
      */}
    </div>
  );
}
