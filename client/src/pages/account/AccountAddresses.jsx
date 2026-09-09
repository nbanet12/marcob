import { useCallback, useState } from 'react';
import AddressSearch from '../../components/AddressSearch';
import { useAuth } from '../../context/Auth';
import { defaultAddressLabel } from '../../lib/format';
import AccountLayout from './AccountLayout';

export default function AccountAddresses() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    zip: user?.defaultZip || '',
    address: user?.defaultAddress || '',
    detail: user?.defaultAddressDetail || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const onAddressChange = useCallback((next) => {
    setForm(next);
    setConfirmClear(false);
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setConfirmClear(false);
    if (!form.address.trim()) {
      setError('주소를 검색해 선택해 주세요.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        defaultZip: form.zip,
        defaultAddress: form.address,
        defaultAddressDetail: form.detail,
      });
      setMessage('기본 배송지를 저장했습니다.');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const clear = async () => {
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await updateProfile({
        defaultZip: '',
        defaultAddress: '',
        defaultAddressDetail: '',
      });
      setForm({ zip: '', address: '', detail: '' });
      setConfirmClear(false);
      setMessage('기본 배송지를 지웠습니다.');
    } catch (err) {
      setError(err.message || '삭제에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountLayout
      section="addresses"
      eyebrow="Address"
      title="Default"
      italic="shipping."
      lead="결제 시 이 주소가 기본으로 채워집니다. 수령인 이름은 주문할 때 입력합니다."
    >
      {defaultAddressLabel(user) ? (
        <p className="account-muted" style={{ marginBottom: 24 }}>현재 {defaultAddressLabel(user)}</p>
      ) : (
        <p className="account-muted" style={{ marginBottom: 24 }}>아직 기본 배송지가 없습니다.</p>
      )}

      <form className="auth-form" onSubmit={save} noValidate>
        {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
        {message ? <p className="account-ok">{message}</p> : null}
        <div className="auth-field">
          <span className="eyebrow auth-field__label">주소</span>
          <AddressSearch
            zip={form.zip}
            address={form.address}
            detail={form.detail}
            onChange={onAddressChange}
          />
        </div>
        <button type="submit" className="btn dark auth-form__submit" disabled={saving}>
          {saving ? 'Saving…' : '배송지 저장'} <span className="arr">→</span>
        </button>
        {user?.defaultAddress ? (
          confirmClear ? (
            <div className="account-inline-confirm">
              <p className="account-muted">저장된 주소를 지웁니다.</p>
              <button type="button" className="auth-link" disabled={saving} onClick={clear}>
                삭제합니다
              </button>
              <button type="button" className="auth-link" disabled={saving} onClick={() => setConfirmClear(false)}>
                취소
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="auth-link"
              style={{ marginTop: 20 }}
              disabled={saving}
              onClick={() => setConfirmClear(true)}
            >
              기본 배송지 삭제
            </button>
          )
        ) : null}
      </form>
    </AccountLayout>
  );
}
