import { useAdminLiveRevision } from '../useAdminLive';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import {
  apiAdminInquiries,
  apiAdminPatchInquiry,
  apiAdminCreateInquiry,
  apiAdminDeleteInquiry,
  apiAdminCustomRequests,
  apiAdminPatchCustomRequest,
  apiAdminCreateCustomRequest,
  apiAdminDeleteCustomRequest,
} from '../../api/commerceApi';
import { AdminChip, AdminLoading, AdminPill } from '../components';
import { ADMIN_BASE } from '../features';
import { useAdminChrome, useAdminHeader } from '../chrome';

const INQ_TYPE = { GENERAL: '일반', PRODUCT: '상품', REFUND: '환불', CANCEL: '취소', EXCHANGE: '교환', AS: 'AS' };
const INQ_STATUS = { OPEN: '접수', ANSWERED: '답변완료', CLOSED: '종료' };
const CUSTOM_STATUS = { SUBMITTED: '접수', REVIEWING: '검토중', IN_PROGRESS: '제작중', DONE: '완료', REJECTED: '거절' };

const CANNED = [
  { label: '사이즈 안내', text: '안녕하세요. 사이즈 교환은 미착용·택 유지 시 7일 이내 가능합니다. 원하시는 사이즈를 알려 주세요.' },
  { label: '재입고', text: '재입고 일정이 확정되면 메일로 안내드리겠습니다. 조금만 기다려 주세요.' },
  { label: '커스텀 검토', text: '요청을 확인했습니다. 제작 가능 여부와 기간을 검토한 뒤 연락드리겠습니다.' },
];

function isOpen(item) {
  return ['OPEN', 'SUBMITTED', 'REVIEWING'].includes(item.status);
}

export default function QueueAdmin({ initialType = 'all' }) {
  const { addLog, showToast } = useAdminChrome();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState(initialType === 'all' ? 'todo' : 'all');
  const [typeFilter, setTypeFilter] = useState(initialType);
  const [activeId, setActiveId] = useState(null);
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('');
  const [quoteAmount, setQuoteAmount] = useState('');
  const [etaNote, setEtaNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ source: 'inquiry', email: '', type: 'GENERAL', subject: '', body: '' });
  const listLoaded = useRef(false);

  const load = useCallback(async () => {
    if (!listLoaded.current) setLoading(true);
    setError('');
    try {
      const [inquiries, customs] = await Promise.all([
        apiAdminInquiries(),
        apiAdminCustomRequests(),
      ]);
      const merged = [
          ...(inquiries || []).map((it) => ({
          ...it,
          source: 'inquiry',
          kind: INQ_TYPE[it.type] || it.type || '문의',
          subject: it.subject,
          who: it.userName || it.userEmail || it.email || INQ_TYPE[it.type] || '문의',
          body: it.body,
        })),
        ...(customs || []).map((it) => ({
          ...it,
          source: 'custom',
          kind: '커스텀',
          subject: it.title,
          who: it.userName || it.userEmail || it.email || '커스텀 신청',
          body: it.description,
        })),
      ].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      setItems(merged);
      setActiveId((cur) => cur || merged[0]?.id || null);
    } catch (err) {
      setError(err.message || '목록을 불러오지 못했습니다.');
    } finally {
      listLoaded.current = true;
      setLoading(false);
    }
  }, []);


  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (typeFilter !== 'all' && it.source !== typeFilter) return false;
      if (view === 'todo') return isOpen(it);
      if (view === 'done') return !isOpen(it);
      return true;
    });
  }, [items, view, typeFilter]);

  const active = items.find((it) => it.id === activeId) || filtered[0] || null;
  const dirty = !!active && (
    reply !== (active.source === 'inquiry' ? (active.adminReply || '') : (active.adminNote || ''))
    || status !== active.status
    || quoteAmount !== (active.source === 'custom' && active.quoteAmount != null ? String(active.quoteAmount) : '')
    || etaNote !== (active.source === 'custom' ? (active.etaNote || '') : '')
  );
  const liveRevision = useAdminLiveRevision(dirty || saving);
  useEffect(() => { load(); }, [load, liveRevision]);


  useEffect(() => {
    if (!active) return;
    setReply(active.source === 'inquiry' ? (active.adminReply || '') : (active.adminNote || ''));
    setStatus(active.status);
    setQuoteAmount(active.source === 'custom' && active.quoteAmount != null ? String(active.quoteAmount) : '');
    setEtaNote(active.source === 'custom' ? (active.etaNote || '') : '');
  }, [active]);

  const openCount = items.filter(isOpen).length;
  useAdminHeader({ count: `미처리 ${openCount}건` });

  const save = async (closeNext = false) => {
    if (!active) return;
    setSaving(true);
    try {
      let updated;
      if (active.source === 'inquiry') {
        updated = await apiAdminPatchInquiry(active.id, { status, adminReply: reply });
        updated = { ...active, ...updated, source: 'inquiry', kind: active.kind, subject: updated.subject || active.subject, body: updated.body || active.body };
      } else {
        updated = await apiAdminPatchCustomRequest(active.id, {
          status,
          adminNote: reply,
          quoteAmount: quoteAmount === '' ? 0 : Number(quoteAmount),
          etaNote,
        });
        updated = { ...active, ...updated, source: 'custom', kind: '커스텀', subject: updated.title || active.subject, body: updated.description || active.body };
      }
      setItems((prev) => prev.map((it) => (it.id === active.id ? { ...it, ...updated } : it)));
      addLog(`${active.kind} 답변 저장 · ${active.subject}`);
      showToast('답변을 저장했습니다');
      if (closeNext) {
        const idx = filtered.findIndex((it) => it.id === active.id);
        const next = filtered[idx + 1] || filtered[idx - 1];
        if (next) setActiveId(next.id);
      }
    } catch (err) {
      showToast(err.message || '저장에 실패했습니다');
    } finally {
      setSaving(false);
    }
  };

  const removeActive = async () => {
    if (!active) return;
    const label = active.source === 'custom' ? '커스텀 신청' : '문의';
    if (!window.confirm(`이 ${label}을 삭제할까요?`)) return;
    setSaving(true);
    try {
      if (active.source === 'inquiry') await apiAdminDeleteInquiry(active.id);
      else await apiAdminDeleteCustomRequest(active.id);
      addLog(`${active.kind} 삭제 · ${active.subject}`);
      showToast(`${label}을 삭제했습니다`);
      setActiveId(null);
      await load();
    } catch (err) {
      showToast(err.message || '삭제에 실패했습니다');
    } finally {
      setSaving(false);
    }
  };

  const createItem = async () => {
    const email = draft.email.trim();
    const subject = draft.subject.trim();
    const body = draft.body.trim();
    if (!email || !subject || !body) {
      showToast('이메일, 제목, 내용을 입력해 주세요');
      return;
    }
    setSaving(true);
    try {
      if (draft.source === 'custom') {
        await apiAdminCreateCustomRequest({ email, title: subject, description: body });
      } else {
        await apiAdminCreateInquiry({ email, type: draft.type, subject, body });
      }
      addLog(`${draft.source === 'custom' ? '커스텀' : '문의'} 등록 · ${subject}`);
      showToast('등록했습니다');
      setComposing(false);
      setDraft({ source: draft.source, email: '', type: 'GENERAL', subject: '', body: '' });
      await load();
    } catch (err) {
      showToast(err.message || '등록에 실패했습니다');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading label="문의·커스텀 불러오는 중…" />;
  if (error && items.length === 0) {
    return (
      <div className="admin-alert admin-alert--error">
        {error}
        <div style={{ marginTop: 12 }}>
          <button type="button" className="admin-btn" onClick={load}>다시 시도</button>
        </div>
      </div>
    );
  }

  const counts = {
    todo: items.filter(isOpen).length,
    inquiry: items.filter((it) => it.source === 'inquiry').length,
    custom: items.filter((it) => it.source === 'custom').length,
    done: items.filter((it) => !isOpen(it)).length,
    all: items.length,
  };

  const statusOptions = active?.source === 'inquiry'
    ? Object.entries(INQ_STATUS)
    : Object.entries(CUSTOM_STATUS);

  return (
    <>
      {error ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 12 }}>{error}</div> : null}
      <div className="admin-filter-row">
        <AdminChip active={view === 'todo' && typeFilter === 'all'} count={counts.todo} onClick={() => { setView('todo'); setTypeFilter('all'); }}>처리 필요</AdminChip>
        <AdminChip active={typeFilter === 'inquiry'} count={counts.inquiry} onClick={() => { setView('all'); setTypeFilter('inquiry'); }}>문의</AdminChip>
        <AdminChip active={typeFilter === 'custom'} count={counts.custom} onClick={() => { setView('all'); setTypeFilter('custom'); }}>커스텀</AdminChip>
        <AdminChip active={view === 'done'} count={counts.done} onClick={() => { setView('done'); setTypeFilter('all'); }}>완료</AdminChip>
        <AdminChip active={view === 'all' && typeFilter === 'all'} count={counts.all} onClick={() => { setView('all'); setTypeFilter('all'); }}>전체</AdminChip>
        <button type="button" className="admin-btn admin-btn--sm" onClick={() => setComposing((open) => !open)}>
          {composing ? '등록 닫기' : '새 문의·커스텀'}
        </button>
      </div>

      {composing ? (
        <div className="admin-panel" style={{ marginBottom: 12, padding: 14 }}>
          <div className="admin-filter-row">
            <AdminChip active={draft.source === 'inquiry'} onClick={() => setDraft((d) => ({ ...d, source: 'inquiry' }))}>문의</AdminChip>
            <AdminChip active={draft.source === 'custom'} onClick={() => setDraft((d) => ({ ...d, source: 'custom' }))}>커스텀</AdminChip>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 8 }}>
            <input
              value={draft.email}
              onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
              placeholder="회원 이메일"
              style={{ padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
            />
            {draft.source === 'inquiry' ? (
              <select
                value={draft.type}
                onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}
                style={{ padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
              >
                {Object.entries(INQ_TYPE).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            ) : <span />}
          </div>
          <input
            value={draft.subject}
            onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))}
            placeholder="제목"
            style={{ display: 'block', width: '100%', marginTop: 8, padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
          />
          <textarea
            value={draft.body}
            onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
            placeholder="내용"
            style={{ display: 'block', width: '100%', minHeight: 80, marginTop: 8, padding: 10, border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13, resize: 'vertical' }}
          />
          <button type="button" className="admin-btn admin-btn--primary" style={{ marginTop: 8 }} disabled={saving} onClick={createItem}>
            {saving ? '등록 중…' : '등록'}
          </button>
        </div>
      ) : null}

      <div className="admin-queue-grid">
        <div className="admin-panel">
          {filtered.length === 0 ? (
            <div className="admin-empty">조건에 맞는 항목이 없습니다.</div>
          ) : filtered.map((q) => (
            <button
              key={q.id}
              type="button"
              className={`admin-queue-item${active?.id === q.id ? ' is-active' : ''}`}
              onClick={() => setActiveId(q.id)}
            >
              <span className={`admin-inbox-dot${isOpen(q) ? ' is-warn' : ''}`} />
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <AdminPill kind="quiet">{q.kind}</AdminPill>
                  <span className="admin-prod-cell__name">{q.subject}</span>
                </span>
                <span className="admin-prod-cell__meta">{q.who} · {(q.createdAt || '').slice(0, 10)}</span>
              </span>
              <AdminPill kind={isOpen(q) ? 'warn' : 'quiet'}>
                {q.source === 'inquiry' ? (INQ_STATUS[q.status] || q.status) : (CUSTOM_STATUS[q.status] || q.status)}
              </AdminPill>
            </button>
          ))}
        </div>

        <aside className="admin-panel" style={{ position: 'sticky', top: 78 }}>
          {active ? (
            <>
              <div className="admin-panel__head">
                <span>
                  <span className="admin-panel__title">{active.subject}</span>
                  <span className="admin-panel__hint" style={{ display: 'block', marginLeft: 0 }}>
                    {active.who} · {(active.createdAt || '').slice(0, 10)}
                  </span>
                </span>
                {active.userId ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    onClick={() => navigate(`${ADMIN_BASE}/customers?open=${encodeURIComponent(active.userId)}`)}
                  >
                    회원 상세
                  </button>
                ) : null}
              </div>
              <div className="admin-panel__body">
                <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: 1.7, color: '#333', whiteSpace: 'pre-wrap' }}>
                  {active.body}
                </p>
                <div className="admin-filter-row">
                  {statusOptions.map(([st, label]) => (
                    <AdminChip key={st} active={status === st} onClick={() => setStatus(st)}>{label}</AdminChip>
                  ))}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#333', marginBottom: 6 }}>빠른 답변 템플릿</div>
                <div className="admin-filter-row">
                  {CANNED.map((c) => (
                    <button key={c.label} type="button" className="admin-pill admin-pill--quiet" style={{ cursor: 'pointer' }} onClick={() => setReply(c.text)}>
                      {c.label}
                    </button>
                  ))}
                </div>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="답변을 입력하세요"
                  style={{ width: '100%', minHeight: 110, padding: 10, border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13, lineHeight: 1.6, resize: 'vertical' }}
                />
                {active.source === 'custom' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#333' }}>
                      견적 금액 (원)
                      <input
                        type="number"
                        min="0"
                        value={quoteAmount}
                        onChange={(e) => setQuoteAmount(e.target.value)}
                        placeholder="고객 화면에 안 보임"
                        style={{ display: 'block', width: '100%', marginTop: 6, padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
                      />
                    </label>
                    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#333' }}>
                      기간 메모
                      <input
                        value={etaNote}
                        onChange={(e) => setEtaNote(e.target.value)}
                        placeholder="메일로 안내할 일정"
                        style={{ display: 'block', width: '100%', marginTop: 6, padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13 }}
                      />
                    </label>
                  </div>
                ) : null}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button type="button" className="admin-btn admin-btn--danger" disabled={saving} onClick={removeActive}>삭제</button>
                  <button type="button" className="admin-btn admin-btn--primary" style={{ flex: 1, padding: 9 }} disabled={saving} onClick={() => save(true)}>
                    {saving ? '저장 중…' : '답변 저장 · 완료 처리'}
                  </button>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => {
                      const idx = filtered.findIndex((it) => it.id === active.id);
                      const next = filtered[idx + 1];
                      if (next) setActiveId(next.id);
                    }}
                  >
                    다음 →
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="admin-empty">항목을 선택하세요.</div>
          )}
        </aside>
      </div>
    </>
  );
}
