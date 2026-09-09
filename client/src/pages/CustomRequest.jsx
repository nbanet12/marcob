import { useCallback, useEffect, useState } from 'react';
import { Reveal, Footer, goLogin } from '../components';
import { AccountBack } from './account/AccountLayout';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/Auth';
import { apiCreateCustomRequest, apiGetMyCustomRequests } from '../api/commerceApi';

const STATUS_LABEL = {
  SUBMITTED: '접수',
  REVIEWING: '검토중',
  IN_PROGRESS: '제작중',
  DONE: '완료',
  REJECTED: '거절',
};

export default function CustomRequest() {
  const { user, ready } = useAuth();
  const [items, setItems] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [form, setForm] = useState({ title: '', description: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setListLoading(true);
    setListError('');
    try {
      const data = await apiGetMyCustomRequests();
      setItems(data);
    } catch (err) {
      setListError(err.message || '신청 내역을 불러오지 못했습니다.');
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.description.trim()) {
      setError('제목과 설명을 입력하세요.');
      return;
    }
    setSubmitting(true);
    try {
      await apiCreateCustomRequest({ title: form.title, description: form.description });
      setForm({ title: '', description: '' });
      await load();
    } catch (err) {
      setError(err.message || '신청에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready || (ready && !user)) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          {!ready ? (
            <p className="eyebrow">Loading…</p>
          ) : (
            <>
              <div className="eyebrow" style={{ marginBottom: 20 }}>Custom</div>
              <h1 className="display" style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: 20 }}>
                로그인이 필요합니다.
              </h1>
              <button type="button" className="btn dark" onClick={() => goLogin()}>
                Sign in <span className="arr">→</span>
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner">
        <div className="auth-page__intro">
          <Reveal>
            <AccountBack />
            <div className="eyebrow" style={{ marginBottom: 28 }}>Custom order</div>
            <h1 className="display auth-page__title">
              커스텀 <span className="display-italic">제작신청.</span>
            </h1>
            <p className="auth-page__lead">원하는 형태·재질·각인을 설명해 주시면 아틀리어에서 검토 후 연락드립니다.</p>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <form className="auth-form" onSubmit={submit} noValidate>
            {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
            <AuthField label="제목" id="custom-title" value={form.title} onChange={(e) => set('title', e.target.value)} />
            <label className="eyebrow auth-field__label" htmlFor="custom-desc" style={{ display: 'block', marginBottom: 6 }}>설명</label>
            <textarea
              id="custom-desc"
              className="auth-field__input"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={6}
              placeholder="원하는 형태, 재질, 사이즈, 각인 문구 등을 자유롭게 적어주세요."
              style={{ width: '100%', marginBottom: 20, resize: 'vertical' }}
            />
            <button type="submit" className="btn dark auth-form__submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit request'} <span className="arr">→</span>
            </button>
          </form>
        </Reveal>

        <Reveal delay={150}>
          <div className="auth-account" style={{ marginTop: 40 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>My requests</div>
            {listError ? <div className="admin-alert admin-alert--error">{listError}</div> : null}
            {listLoading ? (
              <p className="eyebrow">Loading…</p>
            ) : items.length === 0 ? (
              <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>신청 내역이 없습니다.</p>
            ) : (
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {items.map((it) => (
                  <li key={it.id} style={{ fontSize: 14, lineHeight: 1.6, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)', marginBottom: 4 }}>
                      {STATUS_LABEL[it.status] || it.status} · {(it.createdAt || '').slice(0, 10)}
                    </div>
                    <strong>{it.title}</strong>
                    <p style={{ color: 'var(--ink-2)', marginTop: 4 }}>{it.description}</p>
                    {it.adminNote ? (
                      <p style={{ marginTop: 8, padding: 12, background: 'var(--bone-2)', fontSize: 13 }}>
                        <span className="eyebrow">스튜디오 메모</span><br />{it.adminNote}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
