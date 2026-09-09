import { Fragment, useCallback, useEffect, useState } from 'react';
import { apiAdminInquiries, apiAdminPatchInquiry } from '../../api/commerceApi';
import { AdminField, AdminLoading } from '../components';

const TYPE_LABEL = {
  GENERAL: '일반',
  PRODUCT: '상품',
  REFUND: '환불',
  CANCEL: '취소',
  EXCHANGE: '교환',
  AS: 'AS',
};

const STATUS_LABEL = {
  OPEN: '접수',
  ANSWERED: '답변완료',
  CLOSED: '종료',
};

const STATUSES = ['OPEN', 'ANSWERED', 'CLOSED'];

export default function InquiriesAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ status: 'OPEN', adminReply: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiAdminInquiries();
      setItems(data);
    } catch (err) {
      setError(err.message || '문의를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = (item) => {
    if (openId === item.id) {
      setOpenId(null);
      return;
    }
    setOpenId(item.id);
    setSaveError('');
    setForm({ status: item.status, adminReply: item.adminReply || '' });
  };

  const save = async (id) => {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await apiAdminPatchInquiry(id, form);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      setOpenId(null);
    } catch (err) {
      setSaveError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading label="문의 불러오는 중…" />;
  if (error) {
    return (
      <div className="admin-alert admin-alert--error">
        {error}
        <div style={{ marginTop: 12 }}>
          <button type="button" className="admin-btn" onClick={load}>다시 시도</button>
        </div>
      </div>
    );
  }

  const filtered = filter === 'all' ? items : items.filter((it) => it.status === filter);

  return (
    <>
      <div className="admin-actions" style={{ marginBottom: 20 }}>
        {['all', ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            className={`admin-btn${filter === s ? ' admin-btn--primary' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? '전체' : STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>유형</th>
              <th>제목</th>
              <th>상태</th>
              <th>일시</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((it) => (
              <Fragment key={it.id}>
                <tr>
                  <td>{TYPE_LABEL[it.type] || it.type}</td>
                  <td>{it.subject}</td>
                  <td>{STATUS_LABEL[it.status] || it.status}</td>
                  <td style={{ fontSize: 12, color: 'var(--pewter)' }}>{(it.createdAt || '').slice(0, 10)}</td>
                  <td>
                    <button type="button" className="admin-btn" onClick={() => open(it)}>
                      {openId === it.id ? '닫기' : '답변'}
                    </button>
                  </td>
                </tr>
                {openId === it.id ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="admin-card">
                        <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 12, whiteSpace: 'pre-wrap' }}>{it.body}</p>
                        {it.productId ? <p style={{ fontSize: 12, color: 'var(--pewter)' }}>상품 ID: {it.productId}</p> : null}
                        {it.orderId ? <p style={{ fontSize: 12, color: 'var(--pewter)' }}>주문 ID: {it.orderId}</p> : null}
                        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}
                        <AdminField label="상태">
                          <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                          </select>
                        </AdminField>
                        <AdminField label="답변">
                          <textarea
                            value={form.adminReply}
                            onChange={(e) => setForm((f) => ({ ...f, adminReply: e.target.value }))}
                          />
                        </AdminField>
                        <div className="admin-actions">
                          <button type="button" className="admin-btn admin-btn--primary" disabled={saving} onClick={() => save(it.id)}>
                            {saving ? '저장 중…' : '저장'}
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
            {!filtered.length ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--pewter)', padding: 24 }}>문의가 없습니다.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
