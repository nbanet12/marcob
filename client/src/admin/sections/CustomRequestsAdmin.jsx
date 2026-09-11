import { Fragment, useCallback, useEffect, useState } from 'react';
import { apiAdminCustomRequests, apiAdminPatchCustomRequest } from '../../api/commerceApi';
import { AdminField, AdminLoading } from '../components';

const STATUS_LABEL = {
  SUBMITTED: '접수',
  REVIEWING: '검토중',
  IN_PROGRESS: '제작중',
  DONE: '완료',
  REJECTED: '거절',
};

const STATUSES = ['SUBMITTED', 'REVIEWING', 'IN_PROGRESS', 'DONE', 'REJECTED'];

export default function CustomRequestsAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ status: 'SUBMITTED', adminNote: '', quoteAmount: '', etaNote: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiAdminCustomRequests();
      setItems(data);
    } catch (err) {
      setError(err.message || '커스텀 신청을 불러오지 못했습니다.');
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
    setForm({
      status: item.status,
      adminNote: item.adminNote || '',
      quoteAmount: item.quoteAmount != null ? String(item.quoteAmount) : '',
      etaNote: item.etaNote || '',
    });
  };

  const save = async (id) => {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await apiAdminPatchCustomRequest(id, {
        status: form.status,
        adminNote: form.adminNote,
        quoteAmount: form.quoteAmount === '' ? 0 : Number(form.quoteAmount),
        etaNote: form.etaNote,
      });
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      setOpenId(null);
    } catch (err) {
      setSaveError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading label="커스텀 신청 불러오는 중…" />;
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
              <th>제목</th>
              <th>상태</th>
              <th>견적</th>
              <th>일시</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((it) => (
              <Fragment key={it.id}>
                <tr>
                  <td>{it.title}</td>
                  <td>{STATUS_LABEL[it.status] || it.status}</td>
                  <td style={{ fontSize: 12, color: 'var(--pewter)', whiteSpace: 'nowrap' }}>
                    {it.quoteAmount ? `₩ ${Number(it.quoteAmount).toLocaleString('en-US')}` : '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--pewter)' }}>{(it.createdAt || '').slice(0, 10)}</td>
                  <td>
                    <button type="button" className="admin-btn" onClick={() => open(it)}>
                      {openId === it.id ? '닫기' : '처리'}
                    </button>
                  </td>
                </tr>
                {openId === it.id ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="admin-card">
                        <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 12, whiteSpace: 'pre-wrap' }}>{it.description}</p>
                        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}
                        <AdminField label="상태">
                          <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                          </select>
                        </AdminField>
                        <AdminField label="견적 금액 (원)">
                          <input
                            type="number"
                            min="0"
                            value={form.quoteAmount}
                            onChange={(e) => setForm((f) => ({ ...f, quoteAmount: e.target.value }))}
                            placeholder="고객 화면에는 보이지 않습니다"
                          />
                        </AdminField>
                        <AdminField label="기간 메모">
                          <input
                            value={form.etaNote}
                            onChange={(e) => setForm((f) => ({ ...f, etaNote: e.target.value }))}
                            placeholder="예: 상담 후 3–4주. 메일로 안내"
                          />
                        </AdminField>
                        <AdminField label="관리자 메모">
                          <textarea
                            value={form.adminNote}
                            onChange={(e) => setForm((f) => ({ ...f, adminNote: e.target.value }))}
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
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--pewter)', padding: 24 }}>신청 내역이 없습니다.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
