import { useAdminLiveRevision } from '../useAdminLive';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiAdminInventory, apiAdminUpdateInventoryBatch } from '../../api/commerceApi';
import { AdminChip, AdminLoading, AdminPill, AdminSearch, AdminSwitch } from '../components';
import { useAdminChrome, useAdminHeader } from '../chrome';

function cloneSizes(sizes) {
  return (sizes || []).map((s) => ({ label: s.label, quantity: Number(s.quantity) || 0, additionalPrice: Number(s.additionalPrice) || 0, unlimited: !!s.unlimited }));
}

function totalOf(sizes) {
  if (sizes?.some((s) => s.unlimited)) return Infinity;
  return (sizes || []).reduce((a, s) => a + (Number(s.quantity) || 0), 0);
}

function stockState(sizes) {
  const t = totalOf(sizes);
  if (t <= 0) return 'out';
  if (t <= 2) return 'low';
  return 'ok';
}

export default function InventoryAdmin() {
  const { addLog, showToast } = useAdminChrome();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [edits, setEdits] = useState({});
  const [view, setView] = useState('all');
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const listLoaded = useRef(false);

  const load = useCallback(async () => {
    if (!listLoaded.current) setLoading(true);
    setError('');
    try {
      const data = await apiAdminInventory();
      setItems(data);
      const nextEdits = {};
      data.forEach((it) => {
        nextEdits[it.idx] = { visible: it.visible !== false, sizes: cloneSizes(it.sizes) };
      });
      setEdits(nextEdits);
    } catch (err) {
      setError(err.message || '재고를 불러오지 못했습니다.');
    } finally {
      listLoaded.current = true;
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirtyIdx.length) saveAll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const dirtyIdx = useMemo(() => {
    return items.filter((it) => {
      const edit = edits[it.idx];
      if (!edit) return false;
      if ((it.visible !== false) !== edit.visible) return true;
      const orig = cloneSizes(it.sizes);
      if (orig.length !== edit.sizes.length) return true;
      return orig.some((s, i) => s.quantity !== edit.sizes[i]?.quantity || s.label !== edit.sizes[i]?.label || s.unlimited !== edit.sizes[i]?.unlimited);
    }).map((it) => it.idx);
  }, [items, edits]);

  const liveRevision = useAdminLiveRevision(dirtyIdx.length > 0);
  useEffect(() => { load(); }, [load, liveRevision]);

  const setQty = (idx, i, qty) => {
    setEdits((prev) => {
      const cur = prev[idx] || { visible: true, sizes: [] };
      const sizes = cur.sizes.map((s, j) => (j === i ? { ...s, quantity: Math.max(0, Number(qty) || 0) } : s));
      return { ...prev, [idx]: { ...cur, sizes } };
    });
  };

  const bump = (idx, i, delta) => {
    const cur = edits[idx];
    if (!cur) return;
    setQty(idx, i, (Number(cur.sizes[i]?.quantity) || 0) + delta);
  };

  const toggleVisible = (idx) => {
    setEdits((prev) => {
      const cur = prev[idx] || { visible: true, sizes: [] };
      return { ...prev, [idx]: { ...cur, visible: !cur.visible } };
    });
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      const items = dirtyIdx.map((idx) => {
        const edit = edits[idx];
        return { idx, visible: edit.visible, sizes: edit.sizes };
      });
      await apiAdminUpdateInventoryBatch(items);
      window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
      addLog(`재고 ${dirtyIdx.length}건 수정`);
      showToast('재고를 저장했습니다');
      await load();
    } catch (err) {
      showToast(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    const next = {};
    items.forEach((it) => {
      next[it.idx] = { visible: it.visible !== false, sizes: cloneSizes(it.sizes) };
    });
    setEdits(next);
  };

  const rows = items.filter((it) => {
    const edit = edits[it.idx] || { sizes: it.sizes };
    const st = stockState(edit.sizes);
    if (view === 'low' && st === 'ok') return false;
    if (view === 'out' && st !== 'out') return false;
    if (view === 'hidden' && (edit.visible !== false)) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${it.name} ${it.ref}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const counts = {
    all: items.length,
    low: items.filter((it) => stockState((edits[it.idx] || it).sizes) !== 'ok').length,
    out: items.filter((it) => stockState((edits[it.idx] || it).sizes) === 'out').length,
    hidden: items.filter((it) => (edits[it.idx]?.visible ?? it.visible) === false).length,
  };

  useAdminHeader({ count: `${rows.length}개` });

  if (loading) return <AdminLoading label="재고 불러오는 중…" />;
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

  return (
    <>
      {error ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 12 }}>{error}</div> : null}
      <div className="admin-filter-row">
        <AdminChip active={view === 'all'} count={counts.all} onClick={() => setView('all')}>전체</AdminChip>
        <AdminChip active={view === 'low'} count={counts.low} onClick={() => setView('low')}>부족</AdminChip>
        <AdminChip active={view === 'out'} count={counts.out} onClick={() => setView('out')}>품절</AdminChip>
        <AdminChip active={view === 'hidden'} count={counts.hidden} onClick={() => setView('hidden')}>숨김</AdminChip>
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar">
          <AdminSearch value={query} onChange={setQuery} placeholder="상품명 · REF 검색" />
          <span style={{ fontSize: 11.5, color: '#666' }}>{query ? `"${query}" 결과 ${rows.length}개` : `${rows.length}개`}</span>
          <span style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: '#666' }}>재고 0 = 품절 · 2개 이하 = 부족 · 무한 = 주문제작</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table" style={{ minWidth: 820 }}>
            <thead>
              <tr>
                <th>상품</th>
                <th>사이즈별 재고</th>
                <th style={{ textAlign: 'right' }}>합계</th>
                <th>재고 상태</th>
                <th style={{ textAlign: 'center' }}>샵 노출</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((it) => {
                const edit = edits[it.idx] || { visible: it.visible !== false, sizes: cloneSizes(it.sizes) };
                const st = stockState(edit.sizes);
                const dirty = dirtyIdx.includes(it.idx);
                return (
                  <tr key={it.idx}>
                    <td>
                      <div className="admin-prod-cell">
                        {it.imageUrl ? <img src={it.imageUrl} alt="" className="admin-prod-swatch" /> : <span className="admin-prod-swatch" />}
                        <span>
                          <span className="admin-prod-cell__name">{it.name}</span>
                          <span className="admin-prod-cell__meta">{it.ref}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {edit.sizes.map((s, i) => (
                          <div
                            key={s.label + i}
                            className={`admin-qty${s.quantity === 0 ? ' is-zero' : ''}${dirty ? ' is-dirty' : ''}`}
                          >
                            <span className="admin-qty__label">{s.label}</span>
                            <label style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                              <input type="checkbox" style={{ width: 16 }} checked={s.unlimited} onChange={(e) => {
                                const unlimited = e.target.checked;
                                setEdits((prev) => ({ ...prev, [it.idx]: { ...prev[it.idx], sizes: prev[it.idx].sizes.map((row, j) => j === i ? { ...row, unlimited } : row) } }));
                              }} />무한
                            </label>
                            <button type="button" disabled={s.unlimited} onClick={() => bump(it.idx, i, -1)}>−</button>
                            <input
                              value={s.quantity}
                              disabled={s.unlimited}
                              aria-label={`${s.label} 재고`}
                              inputMode="numeric"
                              onChange={(e) => setQty(it.idx, i, e.target.value)}
                            />
                            <button type="button" disabled={s.unlimited} onClick={() => bump(it.idx, i, 1)}>+</button>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{Number.isFinite(totalOf(edit.sizes)) ? totalOf(edit.sizes) : '∞'}</td>
                    <td>
                      <AdminPill kind={st === 'ok' ? 'ok' : 'warn'}>
                        {st === 'ok' ? '정상' : st === 'out' ? '품절' : '부족'}
                      </AdminPill>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <AdminSwitch on={edit.visible} onClick={() => toggleVisible(it.idx)} title="클릭하여 전환" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 ? <div className="admin-empty">조건에 맞는 상품이 없습니다.</div> : null}
      </div>

      {dirtyIdx.length > 0 ? (
        <div className="admin-savebar">
          <span className="admin-savebar__dot" />
          <span style={{ fontSize: 12.5, fontWeight: 500 }}>재고 변경 {dirtyIdx.length}건이 저장되지 않았습니다</span>
          <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,.6)' }}>저장하지 않으면 반영되지 않습니다</span>
          <span style={{ flex: 1 }} />
          <button type="button" className="admin-btn" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.3)' }} onClick={discard}>되돌리기</button>
          <button type="button" className="admin-btn admin-btn--primary" style={{ background: '#fff', color: '#111', borderColor: '#fff' }} disabled={saving} onClick={saveAll}>
            {saving ? '저장 중…' : '저장 (⌘S)'}
          </button>
        </div>
      ) : null}
    </>
  );
}
