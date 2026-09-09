import { useCallback, useEffect, useState } from 'react';
import { Reveal, Footer, goLogin } from '../components';
import { AccountBack } from './account/AccountLayout';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/Auth';
import { apiCreateInquiry, apiGetMyInquiries } from '../api/commerceApi';

const TYPES = [
  { value: 'GENERAL', label: '일반 문의' },
  { value: 'PRODUCT', label: '상품 문의' },
  { value: 'REFUND', label: '환불 문의' },
  { value: 'CANCEL', label: '취소 문의' },
  { value: 'EXCHANGE', label: '교환 문의' },
  { value: 'AS', label: 'AS 문의' },
];

const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));
const STATUS_LABEL = { OPEN: '접수', ANSWERED: '답변완료', CLOSED: '종료' };

export default function Inquiry() {
  const { user, ready } = useAuth();
  const [items, setItems] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [form, setForm] = useState({ type: 'GENERAL', subject: '', body: '', productIdx: '', orderId: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setListLoading(true);
    setListError('');
    try {
      const data = await apiGetMyInquiries();
      setItems(data);
    } catch (err) {
      setListError(err.message || '문의 내역을 불러오지 못했습니다.');
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const orderId = q.get('orderId') || '';
    const productIdx = q.get('productIdx') || '';
    if (!orderId && !productIdx) return;
    setForm((f) => ({
      ...f,
      orderId: orderId || f.orderId,
      productIdx: productIdx || f.productIdx,
      type: productIdx ? 'PRODUCT' : f.type,
    }));
  }, []);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.subject.trim() || !form.body.trim()) {
      setError('제목과 내용을 입력하세요.');
      return;
    }
    setSubmitting(true);
    try {
      await apiCreateInquiry({
        type: form.type,
        subject: form.subject,
        body: form.body,
        productIdx: form.productIdx ? Number(form.productIdx) : null,
        orderId: form.orderId || null,
      });
      setForm({ type: 'GENERAL', subject: '', body: '', productIdx: '', orderId: '' });
      await load();
    } catch (err) {
      setError(err.message || '문의 등록에 실패했습니다.');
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
              <div className="eyebrow" style={{ marginBottom: 20 }}>Inquiry</div>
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
    <main className="page-enter">
      <section className="inquiry-page">
        <div className="inquiry-page__intro">
          <Reveal>
            <AccountBack />
            <div className="eyebrow" style={{ marginBottom: 28 }}>Inquiry</div>
            <h1 className="display auth-page__title">
              문의 <span className="display-italic">하기.</span>
            </h1>
            <p className="auth-page__lead">내 문의 내역을 확인하고, 새 문의를 남겨 주세요.</p>
          </Reveal>
        </div>

        <div className="inquiry-layout">
          <section className="inquiry-panel" aria-labelledby="inquiry-list-heading">
            <Reveal>
              <div className="inquiry-panel__head">
                <div className="eyebrow" style={{ marginBottom: 10 }}>My inquiries</div>
                <h2 id="inquiry-list-heading" className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
                  내 문의
                </h2>
              </div>
            </Reveal>
            {listError ? <p className="auth-form__banner" role="alert">{listError}</p> : null}
            {listLoading ? (
              <p className="eyebrow">Loading…</p>
            ) : items.length === 0 ? (
              <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>아직 등록한 문의가 없습니다.</p>
            ) : (
              <ul className="inquiry-list">
                {items.map((it) => (
                  <li key={it.id} className="inquiry-item">
                    <div className="inquiry-item__meta">
                      {STATUS_LABEL[it.status] || it.status}
                      {' · '}
                      {TYPE_LABEL[it.type] || it.type}
                      {' · '}
                      {(it.createdAt || '').slice(0, 10)}
                    </div>
                    <strong>{it.subject}</strong>
                    <p style={{ color: 'var(--ink-2)', marginTop: 6 }}>{it.body}</p>
                    {it.adminReply ? (
                      <div className="inquiry-item__reply">
                        <span className="eyebrow">답변</span>
                        <p style={{ marginTop: 8 }}>{it.adminReply}</p>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="inquiry-panel inquiry-compose" aria-labelledby="inquiry-form-heading">
            <Reveal delay={80}>
              <div className="inquiry-panel__head">
                <div className="eyebrow" style={{ marginBottom: 10 }}>New inquiry</div>
                <h2 id="inquiry-form-heading" className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
                  문의하기
                </h2>
              </div>
              <form className="auth-form" onSubmit={submit} noValidate>
                {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
                <label className="eyebrow auth-field__label" htmlFor="inquiry-type" style={{ display: 'block', marginBottom: 6 }}>유형</label>
                <select
                  id="inquiry-type"
                  className="auth-field__input"
                  value={form.type}
                  onChange={(e) => set('type', e.target.value)}
                  style={{ marginBottom: 20, width: '100%' }}
                >
                  {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <AuthField label="제목" id="inquiry-subject" value={form.subject} onChange={(e) => set('subject', e.target.value)} />
                <label className="eyebrow auth-field__label" htmlFor="inquiry-body" style={{ display: 'block', marginBottom: 6 }}>내용</label>
                <textarea
                  id="inquiry-body"
                  className="auth-field__input"
                  value={form.body}
                  onChange={(e) => set('body', e.target.value)}
                  rows={5}
                  style={{ width: '100%', marginBottom: 20, resize: 'vertical' }}
                />
                <div className="inquiry-form__row">
                  <AuthField label="상품 번호 (선택)" id="inquiry-product" value={form.productIdx} onChange={(e) => set('productIdx', e.target.value)} required={false} />
                  <AuthField label="주문 ID (선택)" id="inquiry-order" value={form.orderId} onChange={(e) => set('orderId', e.target.value)} required={false} />
                </div>
                <button type="submit" className="btn dark auth-form__submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send inquiry'} <span className="arr">→</span>
                </button>
              </form>
            </Reveal>
          </section>
        </div>
      </section>
      <Footer />
    </main>
  );
}
