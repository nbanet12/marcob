import { useEffect, useState } from 'react';
import AuthField from '../../components/AuthField';
import { navigate } from '../../components';
import { useAuth } from '../../context/Auth';
import AccountLayout from './AccountLayout';
import { apiGetNewsletterMe, apiSubscribeNewsletter, apiUnsubscribeNewsletter } from '../../api/commerceApi';

export default function AccountProfile() {
  const { user, updateProfile, changePassword } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');
  const [newsOn, setNewsOn] = useState(false);
  const [newsBusy, setNewsBusy] = useState(false);
  const [newsMsg, setNewsMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiGetNewsletterMe()
      .then((data) => {
        if (!cancelled) setNewsOn(!!data.subscribed);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!name.trim()) {
      setError('이름을 입력해 주세요.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      setMessage('저장했습니다.');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwMessage('');
    if (newPassword.length < 6) {
      setPwError('새 비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('새 비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setPwSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwMessage('비밀번호를 변경했습니다. 다음 로그인부터 새 비밀번호를 사용하세요.');
    } catch (err) {
      setPwError(err.message || '비밀번호 변경에 실패했습니다.');
    } finally {
      setPwSaving(false);
    }
  };

  const toggleNewsletter = async () => {
    if (!user?.email) return;
    setNewsBusy(true);
    setNewsMsg('');
    try {
      if (newsOn) {
        await apiUnsubscribeNewsletter();
        setNewsOn(false);
        setNewsMsg('뉴스레터 구독을 해지했습니다.');
      } else {
        await apiSubscribeNewsletter(user.email);
        setNewsOn(true);
        setNewsMsg('뉴스레터를 구독했습니다.');
      }
    } catch (err) {
      setNewsMsg(err.message || '처리에 실패했습니다.');
    } finally {
      setNewsBusy(false);
    }
  };

  return (
    <AccountLayout
      section="profile"
      eyebrow="Profile"
      title="Your"
      italic="details."
      lead="이름과 연락처는 주문·문의에 쓰입니다."
    >
      <form className="auth-form" onSubmit={saveProfile} noValidate>
        {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
        {message ? <p className="account-ok">{message}</p> : null}
        <AuthField
          label="Name"
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
        <AuthField
          label="Email"
          id="profile-email"
          type="email"
          value={user?.email || ''}
          onChange={() => {}}
          readOnly
          required={false}
          hint="로그인 ID · 변경할 수 없습니다"
        />
        <AuthField
          label="Phone"
          id="profile-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
          placeholder="010-0000-0000"
          required={false}
          hint="비워 두면 주문할 때 받습니다"
        />
        <button type="submit" className="btn dark auth-form__submit" disabled={saving}>
          {saving ? 'Saving…' : '저장'} <span className="arr">→</span>
        </button>
      </form>

      <section className="account-panel" style={{ marginTop: 56 }}>
        <div className="account-panel__head">
          <span className="eyebrow">Newsletter</span>
        </div>
        <p className="account-muted" style={{ marginBottom: 16 }}>
          시즌 오픈과 에디션 소식을 메일로 받습니다.
        </p>
        {newsMsg ? <p className="account-ok">{newsMsg}</p> : null}
        <button type="button" className="btn ghost" disabled={newsBusy} onClick={toggleNewsletter}>
          {newsBusy ? 'Saving…' : newsOn ? '구독 해지' : '구독하기'}
        </button>
      </section>

      <section className="account-panel" style={{ marginTop: 56 }}>
        <div className="account-panel__head">
          <span className="eyebrow">Password</span>
        </div>
        <p className="account-muted" style={{ marginBottom: 24 }}>
          현재 비밀번호를 확인한 뒤, 새 비밀번호로 바꿉니다.
        </p>
        <form className="auth-form" onSubmit={savePassword} noValidate>
          {pwError ? <p className="auth-form__banner" role="alert">{pwError}</p> : null}
          {pwMessage ? <p className="account-ok">{pwMessage}</p> : null}
          <AuthField
            label="현재 비밀번호"
            id="profile-current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
          <AuthField
            label="새 비밀번호"
            id="profile-new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="6자 이상"
          />
          <AuthField
            label="새 비밀번호 확인"
            id="profile-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
          <button type="submit" className="btn dark auth-form__submit" disabled={pwSaving}>
            {pwSaving ? 'Saving…' : '비밀번호 변경'} <span className="arr">→</span>
          </button>
        </form>
      </section>

      <section className="account-close">
        <span className="eyebrow">Close</span>
        <p className="account-muted">더 이상 이 계정을 쓰지 않는다면, 아틀리에에서 닫을 수 있습니다.</p>
        <button type="button" className="auth-link" onClick={() => navigate('/account/withdraw')}>
          계정 닫기
        </button>
      </section>
    </AccountLayout>
  );
}
