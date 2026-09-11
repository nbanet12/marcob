import { useCallback, useEffect, useState } from 'react';
import { AdminLoading } from '../components';
import { apiAdminNewsletter, apiAdminDeleteNewsletter, apiSubscribeNewsletter, apiAdminNewsletterCsv } from '../../api/commerceApi';
import { useAdminChrome, useAdminHeader } from '../chrome';

function formatDay(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('ko-KR');
  } catch {
    return iso;
  }
}

export default function NewsletterAdmin() {
  const { addLog, showToast } = useAdminChrome();
  const [list, setList] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setList(await apiAdminNewsletter());
    } catch (err) {
      setError(err.message || '구독자를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useAdminHeader({ count: `${list.length}명` });

  const add = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError('');
    try {
      await apiSubscribeNewsletter(email.trim());
      setEmail('');
      addLog(`뉴스레터 구독자 추가 · ${email.trim()}`);
      showToast('구독자를 추가했습니다');
      await load();
    } catch (err) {
      setError(err.message || '추가에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row) => {
    const before = list;
    setList((prev) => prev.filter((n) => n.id !== row.id));
    try {
      await apiAdminDeleteNewsletter(row.id);
      addLog(`뉴스레터 구독자 삭제 · ${row.email}`);
      showToast('구독자를 삭제했습니다', {
        undo: async () => {
          try {
            await apiSubscribeNewsletter(row.email);
            await load();
          } catch {
            setList(before);
          }
        },
      });
    } catch (err) {
      setList(before);
      setError(err.message || '삭제에 실패했습니다.');
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    setError('');
    try {
      await apiAdminNewsletterCsv();
      addLog('뉴스레터 CSV 내보내기');
      showToast('CSV를 내려받았습니다');
    } catch (err) {
      setError(err.message || 'CSV를 내려받지 못했습니다.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <AdminLoading label="뉴스레터 불러오는 중…" />;

  return (
    <>
      {error ? <p className="admin-status-bar__warn" style={{ marginBottom: 16 }}>{error}</p> : null}
      <div className="admin-dash-grid">
        <div className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">구독자</span>
            <span className="admin-panel__hint">{list.length}명</span>
            <button type="button" className="admin-btn admin-btn--sm" disabled={exporting || list.length === 0} onClick={exportCsv}>
              {exporting ? '내보내는 중…' : 'CSV'}
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <tbody>
                {list.length === 0 ? (
                  <tr><td className="admin-empty">구독자 없음</td></tr>
                ) : list.map((n) => (
                  <tr key={n.id}>
                    <td>{n.email}</td>
                    <td style={{ fontSize: 11.5, color: '#666', whiteSpace: 'nowrap' }}>{formatDay(n.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="admin-btn admin-btn--sm admin-btn--danger" onClick={() => remove(n)}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <form className="admin-panel" onSubmit={add}>
          <div className="admin-panel__body">
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>구독자 직접 추가</div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              style={{ width: '100%', padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
            />
            <button type="submit" className="admin-btn admin-btn--primary" disabled={busy} style={{ width: '100%', marginTop: 8, padding: 9 }}>
              {busy ? '추가 중…' : '추가'}
            </button>
            <p style={{ margin: '10px 0 0', fontSize: 11.5, color: '#666', lineHeight: 1.6 }}>
              푸터 구독 폼과 동일한 목록입니다. 삭제는 되돌리기 토스트로 취소할 수 있습니다.
            </p>
          </div>
        </form>
      </div>
    </>
  );
}
