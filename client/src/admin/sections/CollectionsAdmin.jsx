import { useState, useEffect } from 'react';
import { navigate } from '../../hooks/useRoute';
import { getAdminState, updateAdminState, PRODUCT_TONES, PRODUCT_KINDS } from '../store';
import { AdminField, FeLink } from '../components';
import { ADMIN_BASE } from '../features';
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

export default function CollectionsAdmin({ editId }) {
  const state = getAdminState();
  const editing = editId && editId !== 'new' ? state.collections.find((c) => c.id === editId) : null;
  const [form, setForm] = useState(null);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (editId === 'new') setForm({ ...EMPTY_COLLECTION });
    else if (editing) setForm({ ...editing });
    else setForm(null);
  }, [editId, editing?.id]);

  const save = (e) => {
    e.preventDefault();
    setSaveError('');
    const c = { ...form };
    if (!c.id) c.id = `${c.season.toLowerCase()}${c.year}`;
    const productKeys = (c.products || []).map((pk) => (
      typeof pk === 'number' ? pk : Number(pk) || pk
    ));

    updateAdminState((s) => {
      const exists = s.collections.some((x) => x.id === c.id);
      const base = exists
        ? s.collections.map((x) => (x.id === c.id ? { ...c, products: productKeys } : x))
        : [...s.collections, { ...c, products: productKeys }];
      const collections = enforceExclusiveCollections(
        base.map((col) => (col.id === c.id ? { ...c, products: productKeys } : col)),
        c.id,
        productKeys,
      );
      return { ...s, collections };
    });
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

      const owner = findCollectionOwner(state.collections, key, f.id);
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
      <form className="admin-form" onSubmit={save} style={{ maxWidth: 800 }}>
        <div className="admin-field--row">
          <AdminField label="ID">
            <input value={form.id} onChange={(e) => set('id', e.target.value)} />
          </AdminField>
          <AdminField label="제목">
            <input value={form.title} onChange={(e) => set('title', e.target.value)} required />
          </AdminField>
        </div>
        <div className="admin-field--row">
          <AdminField label="Edition N°">
            <input value={form.n} onChange={(e) => set('n', e.target.value)} />
          </AdminField>
          <AdminField label="시즌">
            <select value={form.season} onChange={(e) => set('season', e.target.value)}>
              <option value="FW">FW</option>
              <option value="SS">SS</option>
            </select>
          </AdminField>
          <AdminField label="연도 (2자리)">
            <input value={form.year} onChange={(e) => set('year', e.target.value)} />
          </AdminField>
          <AdminField label="상태">
            <select value={form.status || 'archive'} onChange={(e) => set('status', e.target.value)}>
              <option value="current">current</option>
              <option value="archive">archive</option>
            </select>
          </AdminField>
        </div>
        <AdminField label="태그라인">
          <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </AdminField>
        <AdminField label="소개 (sub)">
          <textarea value={form.sub} onChange={(e) => set('sub', e.target.value)} />
        </AdminField>
        <AdminField label="노트">
          <textarea value={form.note} onChange={(e) => set('note', e.target.value)} />
        </AdminField>
        <div className="admin-field--row">
          <AdminField label="톤">
            <select value={form.tone} onChange={(e) => set('tone', e.target.value)}>
              {PRODUCT_TONES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </AdminField>
          <AdminField label="종류">
            <select value={form.kind} onChange={(e) => set('kind', e.target.value)}>
              {PRODUCT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </AdminField>
          <AdminField label="조각 수">
            <input type="number" value={form.pieces} onChange={(e) => set('pieces', Number(e.target.value))} />
          </AdminField>
        </div>

        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}

        <AdminField
          label="포함 상품"
          hint="상품은 하나의 에디션에만 포함할 수 있습니다. 먼저 상품 관리에서 등록하세요."
        >
          <div className="admin-chips">
            {state.products.map((p) => {
              const key = productKey(p);
              const selected = collectionHasProduct(form, key);
              const owner = !selected ? findCollectionOwner(state.collections, key, form.id) : null;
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
        </AdminField>

        <div className="admin-actions">
          <button type="submit" className="admin-btn admin-btn--primary">저장</button>
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/collections`)}>취소</button>
          {editing ? <FeLink route={`/collections/${editing.id}`} label="FE 컬렉션 보기" /> : null}
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="admin-actions" style={{ marginBottom: 20 }}>
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate(`${ADMIN_BASE}/collections/new`)}>
          + 새 컬렉션
        </button>
        <FeLink route="/collections" />
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Edition</th>
              <th>제목</th>
              <th>시즌</th>
              <th>상태</th>
              <th>상품 수</th>
              <th>FE</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.collections.map((c) => (
              <tr key={c.id}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>N° {c.n}</td>
                <td>{c.title}</td>
                <td>{c.season} {c.year}</td>
                <td>{c.status || 'archive'}</td>
                <td>{c.products?.length || 0}</td>
                <td><FeLink route={`/collections/${c.id}`} /></td>
                <td>
                  <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/collections/${c.id}`)}>편집</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
