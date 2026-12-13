import { useAdminLiveRevision } from '../useAdminLive';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiAdminPlacements, apiAdminReplacePlacements } from '../../api/commerceApi';
import { apiFetchProducts } from '../../api/catalogApi';
import { AdminChip, CompactField, AdminLoading } from '../components';
import { useAdminChrome, useAdminHeader } from '../chrome';

const PAGES = [
  { key: 'MAIN', label: '메인' },
  { key: 'RECOMMEND', label: '추천' },
  { key: 'SHOP', label: '샵' },
];

const DEFAULT_LAYERS = ['featured', 'grid', 'hero'];

function groupByLayer(items) {
  const byLayer = {};
  DEFAULT_LAYERS.forEach((l) => { byLayer[l] = []; });
  (items || []).forEach((it) => {
    if (!byLayer[it.layer]) byLayer[it.layer] = [];
    byLayer[it.layer].push({ productId: it.productId, sortOrder: it.sortOrder });
  });
  Object.keys(byLayer).forEach((l) => {
    byLayer[l] = byLayer[l].sort((a, b) => a.sortOrder - b.sortOrder);
  });
  return byLayer;
}

function flattenLayers(byLayer) {
  const items = [];
  Object.entries(byLayer).forEach(([layer, rows]) => {
    rows.forEach((r, i) => {
      if (!r.productId) return;
      items.push({ layer, productId: String(r.productId), sortOrder: Number(r.sortOrder) || i });
    });
  });
  return items;
}

export default function PlacementsAdmin() {
  const { addLog, showToast } = useAdminChrome();
  const [page, setPage] = useState('MAIN');
  const [layers, setLayers] = useState({});
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const [newLayerName, setNewLayerName] = useState('');
  const [baseline, setBaseline] = useState('{}');
  const loadedPage = useRef(null);
  const liveRevision = useAdminLiveRevision(JSON.stringify(layers) !== baseline || saving);

  const productName = useMemo(() => {
    const map = {};
    products.forEach((p) => { map[p.id] = `${p.name} (#${p.idx})`; });
    return map;
  }, [products]);

  const load = useCallback(async (targetPage) => {
    const background = loadedPage.current === targetPage;
    if (!background) setLoading(true);
    setError('');
    if (!background) setSaved(false);
    try {
      const items = await apiAdminPlacements(targetPage);
      const next = groupByLayer(items);
      setLayers(next);
      setBaseline(JSON.stringify(next));
    } catch (err) {
      setError(err.message || '진열 정보를 불러오지 못했습니다.');
    } finally {
      loadedPage.current = targetPage;
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(page); }, [page, load, liveRevision]);
  useEffect(() => { apiFetchProducts().then(setProducts).catch(() => setProducts([])); }, [liveRevision]);

  const addRow = (layer) => {
    setLayers((prev) => ({
      ...prev,
      [layer]: [...(prev[layer] || []), { productId: '', sortOrder: (prev[layer]?.length || 0) }],
    }));
  };

  const removeRow = (layer, i) => {
    setLayers((prev) => ({ ...prev, [layer]: prev[layer].filter((_, j) => j !== i) }));
  };

  const updateRow = (layer, i, key, value) => {
    setLayers((prev) => ({
      ...prev,
      [layer]: prev[layer].map((r, j) => (j === i ? { ...r, [key]: value } : r)),
    }));
  };

  const addLayer = () => {
    const name = newLayerName.trim();
    if (!name || layers[name]) return;
    setLayers((prev) => ({ ...prev, [name]: [] }));
    setNewLayerName('');
  };

  const removeLayer = (layer) => {
    if (!window.confirm(`"${layer}" 레이어를 삭제할까요? 저장 전까지는 반영되지 않습니다.`)) return;
    setLayers((prev) => {
      const next = { ...prev };
      delete next[layer];
      return next;
    });
  };

  const save = useCallback(async () => {
    setSaveError('');
    setSaved(false);
    setSaving(true);
    try {
      const items = flattenLayers(layers);
      await apiAdminReplacePlacements(page, items);
      window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
      setSaved(true);
      addLog(`${page} 진열 저장`);
      showToast('진열을 저장했습니다');
      await load(page);
    } catch (err) {
      setSaveError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [layers, page, addLog, showToast, load]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : saved ? '저장됨' : '진열 저장',
    primaryAction: save,
  });

  return (
    <>
      <div className="admin-filter-row">
        {PAGES.map((p) => (
          <AdminChip key={p.key} active={page === p.key} onClick={() => setPage(p.key)}>{p.label}</AdminChip>
        ))}
      </div>

      {loading ? <AdminLoading label="진열 정보 불러오는 중…" /> : null}
      {error ? (
        <div className="admin-alert admin-alert--error">
          {error}
          <div style={{ marginTop: 12 }}>
            <button type="button" className="admin-btn" onClick={() => load(page)}>다시 시도</button>
          </div>
        </div>
      ) : null}

      {!loading && !error ? (
        <>
          {saveError ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 16 }}>{saveError}</div> : null}

          <div className="admin-place-grid">
          {Object.keys(layers).map((layer) => (
            <section key={layer} className="admin-panel">
              <div className="admin-panel__head">
                <span className="admin-panel__title">{layer}</span>
                <span className="admin-panel__hint">
                  {!DEFAULT_LAYERS.includes(layer) ? (
                    <button type="button" className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => removeLayer(layer)}>삭제</button>
                  ) : `${(layers[layer] || []).length}개`}
                </span>
              </div>
              <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {(layers[layer] || []).map((row, i) => (
                  <div key={i} className="admin-place-row">
                    <span className="admin-place-row__grip">⠿</span>
                    <span className="admin-prod-swatch" />
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <input
                        value={row.productId}
                        placeholder="상품 id"
                        list="admin-placement-product-ids"
                        onChange={(e) => updateRow(layer, i, 'productId', e.target.value)}
                        style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: 12.5, fontWeight: 500 }}
                      />
                      <span className="admin-prod-cell__meta">
                        {row.productId && productName[row.productId] ? productName[row.productId] : '상품 선택'}
                      </span>
                    </span>
                    <input
                      type="number"
                      value={row.sortOrder}
                      onChange={(e) => updateRow(layer, i, 'sortOrder', Number(e.target.value) || 0)}
                      style={{ width: 44, border: 'none', background: 'transparent', textAlign: 'right', fontSize: 11, color: '#666' }}
                    />
                    <button type="button" className="admin-btn admin-btn--sm" onClick={() => removeRow(layer, i)}>삭제</button>
                  </div>
                ))}
                <button type="button" className="admin-btn" style={{ borderStyle: 'dashed' }} onClick={() => addRow(layer)}>+ 상품 추가</button>
              </div>
            </section>
          ))}
          </div>

          <datalist id="admin-placement-product-ids">
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </datalist>

          <section className="admin-panel" style={{ marginTop: 14, maxWidth: 480 }}>
            <div className="admin-panel__head">
              <span className="admin-panel__title">레이어 추가</span>
            </div>
            <div className="admin-panel__body" style={{ display: 'flex', gap: 8 }}>
              <CompactField label="이름" span>
                <input value={newLayerName} onChange={(e) => setNewLayerName(e.target.value)} placeholder="예: banner" />
              </CompactField>
              <button type="button" className="admin-btn" style={{ alignSelf: 'flex-end', marginBottom: 2 }} onClick={addLayer}>추가</button>
            </div>
          </section>

          <div className="admin-actions" style={{ marginTop: 20 }}>
            <button type="button" className="admin-btn admin-btn--primary" disabled={saving} onClick={save}>
              {saving ? '저장 중…' : saved ? '저장됨 ✓' : `${PAGES.find((p) => p.key === page)?.label} 저장`}
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
