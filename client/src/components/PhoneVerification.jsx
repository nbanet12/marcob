import { useEffect, useState } from 'react';
import { apiPhoneConfig, apiPhoneRequest, apiPhoneVerify } from '../api/authApi';
import { useAuth } from '../context/Auth';
import AuthField from './AuthField';

export default function PhoneVerification() {
  const { user, refreshUser } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [phone, setPhone] = useState(user?.phone || '');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { apiPhoneConfig().then((v) => setEnabled(v.enabled)).catch(() => {}); }, []);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const send = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await apiPhoneRequest(phone);
      setChallenge(result); setCode(''); setResendAt(Date.now() + result.resendAfterSeconds * 1000);
      setMessage('카카오톡으로 인증번호를 발송했습니다. 5분 안에 입력해 주세요.');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const verify = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await apiPhoneVerify(challenge.challengeId, code);
      await refreshUser(); setChallenge(null); setMessage('휴대폰 번호 확인을 완료했습니다.');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));
  return (
    <section className="account-panel" style={{ marginTop: 40 }}>
      <div className="account-panel__head"><span className="eyebrow">휴대폰 번호 확인</span></div>
      <p className="account-muted">카카오톡 인증번호로 연락 가능한 번호인지 확인합니다.</p>
      {user?.phoneVerifiedAt && <p className="account-ok">확인 완료: {user.phone}</p>}
      {!enabled ? <p className="account-muted">카카오톡 인증 서비스를 준비 중입니다.</p> : (
        <form className="auth-form" onSubmit={verify}>
          {error && <p className="auth-form__banner" role="alert">{error}</p>}
          {message && <p className="account-ok" role="status">{message}</p>}
          <AuthField id="verify-phone" label="휴대폰 번호" type="tel" value={phone} autoComplete="tel"
            onChange={(e) => { setPhone(e.target.value); setChallenge(null); }} placeholder="01012345678" />
          <button type="button" className="btn ghost" disabled={busy || wait > 0} onClick={send}>
            {wait > 0 ? `${wait}초 후 재발송` : '카카오톡 인증번호 받기'}
          </button>
          {challenge && <>
            <AuthField id="verify-code" label="인증번호" value={code} inputMode="numeric" autoComplete="one-time-code"
              maxLength={6} onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))} />
            <button type="submit" className="btn dark" disabled={busy || code.length !== 6 || now > Date.parse(challenge.expiresAt)}>인증번호 확인</button>
          </>}
        </form>
      )}
    </section>
  );
}
