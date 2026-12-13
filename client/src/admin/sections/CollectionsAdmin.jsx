import { useAdminLiveRevision } from '../useAdminLive';
import { useState, useEffect, useCallback, useRef } from 'react';
import { navigate } from '../../hooks/useRoute';
import { getAdminState, updateAdminState, cacheApiSnapshot, PRODUCT_TONES, PRODUCT_KINDS } from '../store';
import { AdminLoading, AdminPill, CompactField, FeLink } from '../components';
import { ADMIN_BASE } from '../features';
import { useAdminHeader } from '../chrome';
import { useAuth } from '../../context/Auth';
import {
  apiAdminCollections,
  apiAdminCreateCollection,
  apiAdminUpdateCollection,
  apiAdminDeleteCollection,
  collectionToApiBody,
} from '../../api/commerceApi';
import { apiFetchProducts } from '../../api/catalogApi';
import {
  productKey,
  collectionHasProduct,
  findCollectionOwner,
  formatEditionLabel,
  enforceExclusiveCollections,
} from '../../lib/edition';

const EMPTY_COLLECTION = {
  id: '',
  n: '',
  year: '26',
  season: 'FW',
  title: '',
  pieces: 12,
  tone: 'bone',
  kind: 'ring',
  palette: ['#ebe5d8', '#c4a472', '#0c0b09'],
  status: 'archive',
  sub: '',
  tagline: '',
  focus: '',
  note: '',
  highlights: [{ n: '01', h: '', body: '' }],
  mood: [{ cap: '', tone: 'bone', kind: 'ring', ratio: '3/4' }],
  products: [],
};

/** idx(또는 id) 키 → API 상품 id 문자열 */
function productIdFromKey(products, key) {
  const p = products.find((x) => String(x.idx) === String(key) || x.id === key);
  return p ? String(p.id ?? key) : String(key);
}

/** API 상품 id 문자열 → 관리자 UI에서 쓰는 키(idx 우선) */
function keyFromProductId(products, id) {
  const p = products.find((x) => x.id === id || String(x.idx) === String(id));
  if (!p) return id;
  return p.idx != null ? p.idx : p.id;
}

export default function CollectionsAdmin({ editId }) {
  const { isAdmin } = useAuth();
  const localState = getAdminState();
  const [products, setProducts] = useState(localState.products);
  const [collections, setCollections] = useState(localState.collections);
  const [apiStatus, setApiStatus] = useState('local');
  const [loading, setLoading] = useState(true);
  const listLoaded = useRef(false);
  const [form, setForm] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [baseline, setBaseline] = useState('null');
  const dirty = JSON.stringify(form) !== baseline;
  const liveRevision = useAdminLiveRevision(dirty || saving);

  useAdminHeader({
    count: form ? '' : `${collections.length}개`,
    primaryLabel: form ? (saving ? '저장 중…' : '저장') : '+ 새 컬렉션',
    primaryAction: form
      ? () => document.getElementById('admin-collection-form')?.requestSubmit()
      : () => navigate(`${ADMIN_BASE}/collections/new`),
  });

  const load = useCallback(async () => {
    if (!listLoaded.current) setLoading(true);
    let prods = localState.products;
    try {
      try {
        prods = await apiFetchProducts();
        setProducts(prods);
      } catch {
        setProducts(localState.products);
      }

      if (isAdmin) {
        try {
          const cols = await apiAdminCollections();
          setCollections(cols.map((c) => ({
            ...c,
            products: (c.products || []).map((pid) => keyFromProductId(prods, pid)),
          })));
          setApiStatus('api');
          cacheApiSnapshot({ collections: cols, products: prods });
          return;
        } catch {
          /* fall back to local */
        }
      }
      setCollections(localState.collections);
      setApiStatus('local');
    } finally {
      listLoaded.current = true;
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { load(); }, [load, liveRevision]);

  const editing = editId && editId !== 'new' ? collections.find((c) => c.id === editId) : null;

  useEffect(() => {
    if (dirty && form?.id === editId) return;
    let next = null;
    if (editId === 'new') next = { ...EMPTY_COLLECTION };
    else if (editing) next = {
      ...EMPTY_COLLECTION,
      ...editing,
      highlights: editing.highlights?.length ? editing.highlights : [{ n: '01', h: '', body: '' }],
      mood: editing.mood?.length ? editing.mood : [{ cap: '', tone: editing.tone || 'bone', kind: editing.kind || 'ring', ratio: '3/4' }],
    };
    setForm(next);
    setBaseline(JSON.stringify(next));
  }, [editId, editing]);

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    const c = { ...form };
    if (!c.id) c.id = `${c.season.toLowerCase()}${c.year}`;
    const productKeys = (c.products || []).map((pk) => (
      typeof pk === 'number' ? pk : Number(pk) || pk
    ));

    if (isAdmin && apiStatus === 'api') {
      setSaving(true);
      try {
        const body = collectionToApiBody({
          ...c,
          products: productKeys.map((k) => productIdFromKey(products, k)),
        });
        const exists = collections.some((x) => x.id === c.id);
        if (exists) await apiAdminUpdateCollection(c.id, body);
        else await apiAdminCreateCollection(c.id, body);
        window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
        navigate(`${ADMIN_BASE}/collections`);
        await load();
      } catch (err) {
        setSaveError(err.message || '저장에 실패했습니다.');
      } finally {
        setSaving(false);
      }
      return;
    }

    updateAdminState((s) => {
      const exists = s.collections.some((x) => x.id === c.id);
      const base = exists
        ? s.collections.map((x) => (x.id === c.id ? { ...c, products: productKeys } : x))
        : [...s.collections, { ...c, products: productKeys }];
      const nextCollections = enforceExclusiveCollections(
        base.map((col) => (col.id === c.id ? { ...c, products: productKeys } : col)),
        c.id,
        productKeys,
      );
      return { ...s, collections: nextCollections };
    });
    navigate(`${ADMIN_BASE}/collections`);
  };

  const deleteCollection = async (id) => {
    if (!window.confirm('이 컬렉션을 삭제할까요?')) return;
    if (isAdmin && apiStatus === 'api') {
      try {
        await apiAdminDeleteCollection(id);
        window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
        navigate(`${ADMIN_BASE}/collections`);
        await load();
      } catch (err) {
        setSaveError(err.message || '삭제에 실패했습니다.');
      }
      return;
    }
    updateAdminState((s) => ({ ...s, collections: s.collections.filter((x) => x.id !== id) }));
    setCollections((prev) => prev.filter((x) => x.id !== id));
    navigate(`${ADMIN_BASE}/collections`);
  };

  const toggleProduct = (product) => {
    const key = productKey(product);
    if (key == null) return;

    setForm((f) => {
      const has = collectionHasProduct(f, key);
      if (has) {
        return {
          ...f,
          products: (f.products || []).filter((pk) => String(pk) !== String(key)),
        };
      }

      const owner = findCollectionOwner(collections, key, f.id);
      if (owner) {
        setSaveError(
          `"${product.name}"은(는) 이미 ${formatEditionLabel(owner)}에 포함되어 있습니다. `
          + '다른 에디션에서 제거한 뒤 추가하세요.',
        );
        return f;
      }

      setSaveError('');
      return { ...f, products: [...(f.products || []), key] };
    });
  };

  if (loading) return <AdminLoading label="컬렉션 불러오는 중…" />;

  if (editId && editId !== 'new' && !editing) {
    return (
      <div className="admin-empty">
        <p>컬렉션을 찾을 수 없습니다.</p>
        <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/collections`)}>목록으로</button>
      </div>
    );
  }

  if (form) {
    const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

    return (
      <form id="admin-collection-form" className="admin-content-form" onSubmit={save}>
        <div className="admin-filter-row">
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/collections`)}>← 목록</button>
          <span style={{ fontSize: 12, color: '#666' }}>상품은 하나의 에디션에만 배정됩니다</span>
        </div>

        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">에디션 정보</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="ID">
              <input value={form.id} onChange={(e) => set('id', e.target.value)} />
            </CompactField>
            <CompactField label="제목">
              <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </CompactField>
            <CompactField label="Edition N°">
              <input value={form.n} onChange={(e) => set('n', e.target.value)} />
            </CompactField>
            <CompactField label="시즌">
              <select value={form.season} onChange={(e) => set('season', e.target.value)}>
                <option value="FW">FW</option>
                <option value="SS">SS</option>
              </select>
            </CompactField>
            <CompactField label="연도">
              <input value={form.year} onChange={(e) => set('year', e.target.value)} placeholder="26" />
            </CompactField>
            <CompactField label="상태">
              <select value={form.status || 'archive'} onChange={(e) => set('status', e.target.value)}>
                <option value="current">진행</option>
                <option value="archive">아카이브</option>
              </select>
            </CompactField>
            <CompactField label="태그라인" span>
              <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
            </CompactField>
            <CompactField label="소개" span>
              <textarea value={form.sub} onChange={(e) => set('sub', e.target.value)} />
            </CompactField>
            <CompactField label="노트" span>
              <textarea value={form.note} onChange={(e) => set('note', e.target.value)} />
            </CompactField>
            <CompactField label="포커스" span>
              <input value={form.focus || ''} onChange={(e) => set('focus', e.target.value)} placeholder="14k gold · brushed silver" />
            </CompactField>
            <CompactField label="톤">
              <select value={form.tone} onChange={(e) => set('tone', e.target.value)}>
                {PRODUCT_TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </CompactField>
            <CompactField label="종류">
              <select value={form.kind} onChange={(e) => set('kind', e.target.value)}>
                {PRODUCT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </CompactField>
            <CompactField label="조각 수">
              <input type="number" value={form.pieces} onChange={(e) => set('pieces', Number(e.target.value))} />
            </CompactField>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">하이라이트</span>
            <span className="admin-panel__hint">컬렉션 상세 본문</span>
          </div>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(form.highlights || []).map((h, i) => (
              <div key={i} className="admin-field-grid">
                <CompactField label="번호">
                  <input value={h.n} onChange={(e) => {
                    const next = [...form.highlights];
                    next[i] = { ...next[i], n: e.target.value };
                    set('highlights', next);
                  }} />
                </CompactField>
                <CompactField label="제목">
                  <input value={h.h} onChange={(e) => {
                    const next = [...form.highlights];
                    next[i] = { ...next[i], h: e.target.value };
                    set('highlights', next);
                  }} />
                </CompactField>
                <CompactField label="본문" span>
                  <textarea value={h.body} onChange={(e) => {
                    const next = [...form.highlights];
                    next[i] = { ...next[i], body: e.target.value };
                    set('highlights', next);
                  }} />
                </CompactField>
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    disabled={(form.highlights || []).length <= 1}
                    onClick={() => set('highlights', form.highlights.filter((_, j) => j !== i))}
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="admin-btn"
              style={{ alignSelf: 'flex-start', borderStyle: 'dashed' }}
              onClick={() => set('highlights', [...(form.highlights || []), { n: String((form.highlights?.length || 0) + 1).padStart(2, '0'), h: '', body: '' }])}
            >
              + 하이라이트
            </button>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">무드</span>
            <span className="admin-panel__hint">컬렉션 하단 무드 보드</span>
          </div>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(form.mood || []).map((m, i) => (
              <div key={i} className="admin-field-grid">
                <CompactField label="캡션" span>
                  <input value={m.cap} onChange={(e) => {
                    const next = [...form.mood];
                    next[i] = { ...next[i], cap: e.target.value };
                    set('mood', next);
                  }} />
                </CompactField>
                <CompactField label="톤">
                  <select value={m.tone} onChange={(e) => {
                    const next = [...form.mood];
                    next[i] = { ...next[i], tone: e.target.value };
                    set('mood', next);
                  }}>
                    {PRODUCT_TONES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </CompactField>
                <CompactField label="종류">
                  <select value={m.kind} onChange={(e) => {
                    const next = [...form.mood];
                    next[i] = { ...next[i], kind: e.target.value };
                    set('mood', next);
                  }}>
                    {PRODUCT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                </CompactField>
                <CompactField label="비율">
                  <input value={m.ratio} onChange={(e) => {
                    const next = [...form.mood];
                    next[i] = { ...next[i], ratio: e.target.value };
                    set('mood', next);
                  }} />
                </CompactField>
                <div style={{ gridColumn: '1 / -1' }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    disabled={(form.mood || []).length <= 1}
                    onClick={() => set('mood', form.mood.filter((_, j) => j !== i))}
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="admin-btn"
              style={{ alignSelf: 'flex-start', borderStyle: 'dashed' }}
              onClick={() => set('mood', [...(form.mood || []), { cap: '', tone: form.tone || 'bone', kind: form.kind || 'ring', ratio: '3/4' }])}
            >
              + 무드
            </button>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">포함 상품</span>
            <span className="admin-panel__hint">{form.products?.length || 0}개 · 상품은 하나의 에디션에만 배정</span>
          </div>
          <div className="admin-panel__body">
            <div className="admin-chips">
              {products.map((p) => {
                const key = productKey(p);
                const selected = collectionHasProduct(form, key);
                const owner = !selected ? findCollectionOwner(collections, key, form.id) : null;
                const disabled = !!owner;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`admin-chip${selected ? ' selected' : ''}${disabled ? ' is-disabled' : ''}`}
                    disabled={disabled}
                    title={owner ? `${formatEditionLabel(owner)}에 배정됨` : undefined}
                    onClick={() => !disabled && toggleProduct(p)}
                  >
                    {p.name}
                    {owner ? ` · ${owner.title}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="admin-actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </button>
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/collections`)}>취소</button>
          {editing ? <FeLink route={`/collections/${editing.id}`} label="FE 컬렉션 보기" /> : null}
          {editing ? (
            <button type="button" className="admin-btn admin-btn--danger" style={{ marginLeft: 'auto' }} onClick={() => deleteCollection(editing.id)}>삭제</button>
          ) : null}
        </div>
      </form>
    );
  }

  return (
    <>
      {saveError ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 16 }}>{saveError}</div> : null}
      <div className="admin-col-grid">
        {collections.map((c) => {
          const chips = (c.products || []).slice(0, 4).map((id) => {
            const p = products.find((x) => String(x.idx) === String(id) || x.id === id);
            return p?.name || id;
          });
          return (
            <section key={c.id} className="admin-col-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div className="admin-col-card__n">N° {c.n} · {c.season} {c.year}</div>
                  <div className="admin-col-card__title">{c.title}</div>
                </div>
                <AdminPill kind={c.status === 'current' ? 'ink' : 'quiet'}>
                  {c.status === 'current' ? '진행' : '아카이브'}
                </AdminPill>
              </div>
              <p className="admin-col-card__tag">{c.tagline || c.sub}</p>
              <div className="admin-col-card__chips">
                {chips.map((label) => <span key={label}>{label}</span>)}
              </div>
              <div className="admin-col-card__foot">
                <span>{c.products?.length || 0}개 상품</span>
                <span style={{ flex: 1 }} />
                <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(`${ADMIN_BASE}/collections/${c.id}`)}>편집</button>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
