import { useState, useEffect, useCallback } from 'react';
import { navigate } from '../../hooks/useRoute';
import {
  getAdminState,
  updateAdminState,
  PRODUCT_CATEGORIES,
  PRODUCT_MATERIALS,
} from '../store';
import { findCollectionForProduct, formatEditionLabel } from '../../lib/edition';
import {
  apiAdminProducts,
  apiAdminCreateProduct,
  apiAdminUpdateProduct,
  apiAdminDeleteProduct,
  apiAdminUploadProductImage,
  productToApiBody,
  apiFetchProducts,
  toDatetimeLocal,
  normalizeProductImages,
  normalizeSizeRows,
  sizeRowsFromProduct,
  PRODUCT_IMAGE_SLOTS,
} from '../../api/catalogApi';
import { useAuth } from '../../context/Auth';
import { shopProductPath } from '../../lib/productRoutes';
import { AdminField, AdminLoading, FeLink, PriceCell } from '../components';
import { AdminSplit } from '../AdminSplit';
import { ADMIN_BASE } from '../features';

function kindFromCategory(cat) {
  const map = {
    Rings: 'ring',
    Necklaces: 'chain',
    Earrings: 'earring',
    Bracelets: 'cuff',
    Objects: 'pendant',
  };
  return map[cat] || 'ring';
}

const NEW_PRODUCT = {
  name: '',
  ref: '',
  price: 0,
  tone: 'bone',
  kind: 'ring',
  cat: 'Rings',
  mat: '14k yellow gold',
  stockNew: false,
  visible: true,
  imageUrl: '',
  images: [],
  sizeRows: [{ label: 'One', quantity: 1 }],
  publishAt: '',
  preOrder: false,
  preOrderStartAt: '',
  preOrderEndAt: '',
  showBeforeOpen: false,
};

function initForm(product) {
  const images = normalizeProductImages(product);
  return {
    ...NEW_PRODUCT,
    ...product,
    visible: product?.visible !== false,
    images,
    sizeRows: sizeRowsFromProduct(product, getAdminState().inventory),
    publishAt: product?.publishAt ? toDatetimeLocal(product.publishAt) : '',
    preOrder: !!product?.preOrder,
    preOrderStartAt: product?.preOrderStartAt ? toDatetimeLocal(product.preOrderStartAt) : '',
    preOrderEndAt: product?.preOrderEndAt ? toDatetimeLocal(product.preOrderEndAt) : '',
    showBeforeOpen: !!product?.showBeforeOpen,
  };
}

export default function ProductsAdmin({ editId }) {
  const { isAdmin, ready } = useAuth();
  const [products, setProducts] = useState([]);
  const [apiStatus, setApiStatus] = useState('loading');
  const [listLoading, setListLoading] = useState(true);
  const [saveError, setSaveError] = useState('');
  const [uploadingSlot, setUploadingSlot] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [listError, setListError] = useState('');
  const localState = getAdminState();
  const editing = editId && editId !== 'new'
    ? products.find((p) => String(p.idx) === String(editId) || p.id === editId)
      || localState.products.find((p) => String(p.idx) === String(editId) || p.id === editId)
    : null;
  const [form, setForm] = useState(null);

  const loadProducts = useCallback(async () => {
    setListLoading(true);
    try {
      if (isAdmin) {
        try {
          const data = await apiAdminProducts();
          setProducts(data);
          setApiStatus('api');
          return;
        } catch {
          /* fallback */
        }
      }
      try {
        const data = await apiFetchProducts();
        setProducts(data);
        setApiStatus('api-readonly');
      } catch {
        setProducts(localState.products);
        setApiStatus('local');
      }
    } finally {
      setListLoading(false);
    }
  }, [isAdmin, localState.products]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  useEffect(() => {
    if (editId === 'new') setForm(initForm({ ...NEW_PRODUCT }));
    else if (editing) setForm(initForm(editing));
    else setForm(null);
  }, [editId, editing?.idx]);

  const syncLocalStore = (list) => {
    updateAdminState((s) => ({ ...s, products: list }));
    window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
  };

  const buildPayload = (raw) => {
    const p = { ...raw };
    p.kind = kindFromCategory(p.cat);
    p.tone = p.tone || 'bone';
    p.sizeRows = normalizeSizeRows(raw.sizeRows);
    p.sizes = p.sizeRows;
    p.images = (raw.images || []).filter((img) => img.url).map(({ url, ratio, label }) => ({ url, ratio, label }));
    p.imageUrl = p.images[0]?.url || '';
    return p;
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaveError('');
    const p = buildPayload(form);
    if (p.preOrder) {
      if (!p.preOrderStartAt || !p.preOrderEndAt) {
        setSaveError('프리오더 상품은 접수 시작·종료 시각을 모두 입력하세요.');
        return;
      }
      if (new Date(p.preOrderEndAt) <= new Date(p.preOrderStartAt)) {
        setSaveError('프리오더 종료 시각은 시작 시각보다 뒤여야 합니다.');
        return;
      }
    }
    if (isAdmin && apiStatus.startsWith('api')) {
      try {
        const body = productToApiBody(p);
        if (editing?.idx != null) await apiAdminUpdateProduct(editing.idx, body);
        else await apiAdminCreateProduct(body);
        await loadProducts();
        syncLocalStore(await apiFetchProducts().catch(() => products));
        navigate(`${ADMIN_BASE}/products`);
        return;
      } catch (err) {
        setSaveError(err.message);
        return;
      }
    }

    updateAdminState((s) => {
      const nextIdx = editing?.idx
        ?? Math.max(0, ...s.products.map((x) => x.idx || 0)) + 1;
      const nextId = editing?.id || `local-${nextIdx}`;
      const saved = { ...p, idx: nextIdx, id: nextId };
      const exists = s.products.some((x) => x.idx === nextIdx);
      const next = exists
        ? s.products.map((x) => (x.idx === nextIdx ? saved : x))
        : [...s.products, saved];
      const inventory = { ...s.inventory };
      const bySize = {};
      (saved.sizeRows || []).forEach((row) => { bySize[row.label] = row.quantity; });
      inventory[nextId] = {
        visible: saved.visible !== false,
        total: Object.values(bySize).reduce((a, b) => a + b, 0),
        bySize,
      };
      return { ...s, products: next, inventory };
    });
    navigate(`${ADMIN_BASE}/products`);
  };

  const deleteProduct = async (idx) => {
    if (!window.confirm('이 상품을 삭제할까요?')) return;
    if (isAdmin && apiStatus.startsWith('api')) {
      try {
        await apiAdminDeleteProduct(idx);
        await loadProducts();
        syncLocalStore(await apiFetchProducts().catch(() => products.filter((x) => x.idx !== idx)));
      } catch (err) {
        setSaveError(err.message);
      }
      navigate(`${ADMIN_BASE}/products`);
      return;
    }
    updateAdminState((s) => ({ ...s, products: s.products.filter((x) => x.idx !== idx) }));
    navigate(`${ADMIN_BASE}/products`);
  };

  const ensureProductForUpload = async () => {
    const p = buildPayload(form);
    if (!p.name?.trim()) throw new Error('상품명을 입력하세요.');
    if (!(p.mat || '').trim() && !(form.mat || '').trim()) {
      throw new Error('재질을 선택하세요.');
    }
    if (!apiStatus.startsWith('api')) {
      throw new Error('이미지 업로드는 API(Supabase) 연결 상태에서만 가능합니다.');
    }

    const body = productToApiBody(p);
    if (form.idx != null) {
      await apiAdminUpdateProduct(form.idx, body);
      return form.idx;
    }
    const created = await apiAdminCreateProduct(body);
    setForm((f) => ({ ...f, idx: created.idx, id: created.id }));
    await loadProducts();
    return created.idx;
  };

  const productToApiPayload = (product, overrides = {}) => {
    const merged = { ...product, ...overrides };
    return productToApiBody({
      ...merged,
      sizeRows: normalizeSizeRows(merged.sizes || merged.sizeRows),
      publishAt: merged.publishAt ? toDatetimeLocal(merged.publishAt) : '',
      preOrderStartAt: merged.preOrderStartAt ? toDatetimeLocal(merged.preOrderStartAt) : '',
      preOrderEndAt: merged.preOrderEndAt ? toDatetimeLocal(merged.preOrderEndAt) : '',
    });
  };

  const toggleVisibility = async (product) => {
    const isVisible = product.visible !== false;
    const nextVisible = !isVisible;
    const message = nextVisible
      ? `[노출] "${product.name}"\n\n샵 목록·상세 페이지에 표시됩니다. 계속할까요?`
      : `[숨김] "${product.name}"\n\n샵에서 보이지 않으며, 고객이 상세 페이지에 접근할 수 없습니다. 계속할까요?`;
    if (!window.confirm(message)) return;

    setListError('');
    setTogglingId(product.idx);

    try {
      if (isAdmin && apiStatus.startsWith('api')) {
        const body = productToApiPayload(product, { visible: nextVisible });
        await apiAdminUpdateProduct(product.idx, body);
        await loadProducts();
        syncLocalStore(await apiFetchProducts().catch(() => products));
      } else {
        updateAdminState((s) => {
          const next = s.products.map((p) => (
            p.id === product.id ? { ...p, visible: nextVisible } : p
          ));
          const inventory = { ...s.inventory };
          if (inventory[product.id]) {
            inventory[product.id] = { ...inventory[product.id], visible: nextVisible };
          }
          return { ...s, products: next, inventory };
        });
        setProducts((prev) => prev.map((p) => (
          p.id === product.id ? { ...p, visible: nextVisible } : p
        )));
      }
    } catch (err) {
      setListError(err.message || '노출 상태 변경에 실패했습니다.');
    } finally {
      setTogglingId(null);
    }
  };

  const onImagePick = async (slotDef, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !form) return;
    if (!isAdmin) {
      setSaveError('이미지 업로드는 ADMIN 로그인 후 사용할 수 있습니다.');
      return;
    }
    setUploadingSlot(slotDef.slot);
    setSaveError('');
    try {
      const idx = await ensureProductForUpload();
      const res = await apiAdminUploadProductImage(idx, file, slotDef);
      const images = normalizeProductImages(res.product);
      setForm((f) => ({ ...f, images, imageUrl: res.imageUrl || f.imageUrl }));
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setUploadingSlot(null);
    }
  };

  if (listLoading && editId) {
    return <AdminLoading label="상품 불러오는 중…" />;
  }

  if (editId && editId !== 'new' && !editing && ready && !listLoading) {
    return (
      <div className="admin-empty">
        <p>상품을 찾을 수 없습니다.</p>
        <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/products`)}>목록으로</button>
      </div>
    );
  }

  if (form) {
    const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
    const linkedEdition = formatEditionLabel(
      findCollectionForProduct(localState.collections, form),
    );
    const previewForm = {
      ...buildPayload(form),
      editionLabel: linkedEdition,
      imageUrl: form.images?.find((i) => i.url)?.url || form.imageUrl,
    };

    const matKnown = PRODUCT_MATERIALS.some((m) => m.value === form.mat);

    const formFields = (
      <form className="admin-form admin-form--product" onSubmit={saveProduct}>
        <div className="admin-form-head">
          <div>
            <h2 className="admin-form-head__title">{editing ? '상품 편집' : '새 상품'}</h2>
            <p className="admin-form-head__sub">
              {editing ? `${form.ref || form.id} · 저장 후 샵에 반영됩니다.` : '필수 항목을 입력한 뒤 저장하세요.'}
            </p>
          </div>
          {editing ? (
            <span className={`admin-visibility-pill ${form.visible !== false ? 'is-on' : 'is-off'}`}>
              {form.visible !== false ? '샵 노출' : '숨김'}
            </span>
          ) : null}
        </div>

        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}

        <section className="admin-form-section">
          <h3 className="admin-form-section__title">기본 정보</h3>
          <div className="admin-form-section__body">
        <AdminField label="상품명">
          <input className="admin-input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
        </AdminField>
        <div className="admin-field--row">
          {form.idx != null ? (
            <AdminField label="상품 번호">
              <input className="admin-input" value={form.idx} readOnly disabled />
            </AdminField>
          ) : null}
          <AdminField label="REF">
            <input className="admin-input" value={form.ref} onChange={(e) => set('ref', e.target.value)} placeholder="OBJ-R-014" />
          </AdminField>
        </div>
        <div className="admin-field--row">
          <AdminField label="가격 (KRW)">
            <input className="admin-input" type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
          </AdminField>
          <AdminField label="소속 에디션" hint="에디션 관리에서 이 상품을 추가하세요">
            <input
              className="admin-input"
              value={linkedEdition || '미배정'}
              readOnly
              disabled
            />
          </AdminField>
        </div>
        <div className="admin-field--row">
          <AdminField label="카테고리">
            <select className="admin-input" value={form.cat} onChange={(e) => set('cat', e.target.value)}>
              {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </AdminField>
          <AdminField label="재질">
            <select className="admin-input" value={form.mat || ''} onChange={(e) => set('mat', e.target.value)} required>
              {!form.mat ? <option value="">선택</option> : null}
              {!matKnown && form.mat ? (
                <option value={form.mat}>{form.mat} (기존)</option>
              ) : null}
              {PRODUCT_MATERIALS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </AdminField>
        </div>
          </div>
        </section>

        <section className="admin-form-section">
          <h3 className="admin-form-section__title">사이즈 · 재고</h3>
          <div className="admin-form-section__body">
        <AdminField label="사이즈 목록" hint="사이즈별 판매 가능 수량. 0이면 품절로 표시됩니다.">
          <div className="admin-size-rows">
            {(form.sizeRows || []).map((row, i) => (
              <div key={i} className="admin-size-row">
                <input className="admin-input"
                  value={row.label}
                  onChange={(e) => {
                    const next = [...form.sizeRows];
                    next[i] = { ...next[i], label: e.target.value };
                    set('sizeRows', next);
                  }}
                  placeholder="8 / M / One"
                  aria-label={`사이즈 ${i + 1}`}
                />
                <input className="admin-input admin-input--qty"
                  type="number"
                  min={0}
                  value={row.quantity}
                  onChange={(e) => {
                    const next = [...form.sizeRows];
                    next[i] = { ...next[i], quantity: Math.max(0, Number(e.target.value) || 0) };
                    set('sizeRows', next);
                  }}
                  aria-label={`수량 ${i + 1}`}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  disabled={(form.sizeRows || []).length <= 1}
                  onClick={() => set('sizeRows', form.sizeRows.filter((_, j) => j !== i))}
                >
                  삭제
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-btn"
              onClick={() => set('sizeRows', [...(form.sizeRows || []), { label: '', quantity: 1 }])}
            >
              + 사이즈 추가
            </button>
          </div>
          <div className="admin-preorder-block">
            <label className="admin-option admin-option--inline">
              <input
                type="checkbox"
                checked={!!form.preOrder}
                onChange={(e) => set('preOrder', e.target.checked)}
              />
              <span>프리오더 상품</span>
            </label>
            {form.preOrder ? (
              <div className="admin-preorder-period">
                <div className="admin-field--row">
                  <AdminField label="접수 시작">
                    <input className="admin-input"
                      type="datetime-local"
                      value={form.preOrderStartAt || ''}
                      onChange={(e) => set('preOrderStartAt', e.target.value)}
                      required
                    />
                  </AdminField>
                  <AdminField label="접수 종료">
                    <input className="admin-input"
                      type="datetime-local"
                      value={form.preOrderEndAt || ''}
                      onChange={(e) => set('preOrderEndAt', e.target.value)}
                      required
                    />
                  </AdminField>
                </div>
                <p className="admin-field__hint">종료 시각 이후에는 구매·예약이 불가합니다.</p>
              </div>
            ) : null}
          </div>
        </AdminField>
          </div>
        </section>

        <section className="admin-form-section">
          <h3 className="admin-form-section__title">노출 · 오픈</h3>
          <div className="admin-form-section__body">
        <AdminField label="오픈 예약" hint="오픈 시각까지 구매 불가. 오픈 전 샵 노출을 켜면 카운트다운과 함께 미리보기됩니다.">
          <input className="admin-input"
            type="datetime-local"
            value={form.publishAt || ''}
            onChange={(e) => set('publishAt', e.target.value)}
          />
        </AdminField>

        <AdminField label="표시 옵션">
          <div className="admin-options-grid">
            <label className="admin-option">
              <input type="checkbox" checked={!!form.stockNew} onChange={(e) => set('stockNew', e.target.checked)} />
              <span>NEW 배지</span>
            </label>
            <label className="admin-option">
              <input type="checkbox" checked={form.visible !== false} onChange={(e) => set('visible', e.target.checked)} />
              <span>샵 목록 노출</span>
            </label>
            <label className="admin-option">
              <input type="checkbox" checked={!!form.showBeforeOpen} onChange={(e) => set('showBeforeOpen', e.target.checked)} />
              <span>오픈 전 샵 미리보기</span>
            </label>
          </div>
        </AdminField>
          </div>
        </section>

        <section className="admin-form-section">
          <h3 className="admin-form-section__title">상품 이미지</h3>
          <div className="admin-form-section__body">
        <AdminField
          label="PDP 갤러리"
          hint={form.id
            ? 'HERO(슬롯 1)가 샵 썸네일로 사용됩니다. 업로드 시 상품 자동 저장 · ADMIN 로그인 필요.'
            : 'ID를 먼저 입력하세요.'}
        >
          <div className="admin-image-slots">
            {(form.images || PRODUCT_IMAGE_SLOTS).map((slot) => (
              <div key={slot.slot} className="admin-image-slot">
                <div className="admin-image-slot__head">
                  <span>{slot.label || slot.hint}</span>
                  <span style={{ color: 'var(--pewter)' }}>{slot.ratio}</span>
                </div>
                {slot.url ? (
                  <img src={slot.url} alt="" className="admin-image-slot__preview" style={{ aspectRatio: slot.ratio.replace('/', ' / ') }} />
                ) : (
                  <div className="admin-image-slot__empty" style={{ aspectRatio: slot.ratio.replace('/', ' / ') }}>이미지 없음</div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={!form.name?.trim() || uploadingSlot === slot.slot}
                  onChange={(e) => onImagePick(slot, e)}
                />
              </div>
            ))}
          </div>
        </AdminField>
          </div>
        </section>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn--primary">저장</button>
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/products`)}>취소</button>
          {editing ? <FeLink route={shopProductPath(editing)} label="FE 상세 보기" /> : null}
          {editing ? (
            <button type="button" className="admin-btn admin-btn--danger" onClick={() => deleteProduct(editing.idx)}>삭제</button>
          ) : null}
        </div>
      </form>
    );

    return (
      <AdminSplit data={previewForm} previewVariant="product" previewLabel="상품 상세 미리보기">
        {formFields}
      </AdminSplit>
    );
  }

  return (
    <div className="admin-product-workspace">
      <div className="admin-page-head">
        <div>
          <h2 className="admin-page-head__title">상품 관리</h2>
          <p className="admin-page-head__sub">총 {products.length}개 · 노출 {products.filter((p) => p.visible !== false).length}개</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate(`${ADMIN_BASE}/products/new`)}>
            + 새 상품
          </button>
          <FeLink route="/shop" label="FE 샵 목록" />
          <button type="button" className="admin-btn" onClick={loadProducts} disabled={listLoading}>
            {listLoading ? '불러오는 중…' : '새로고침'}
          </button>
        </div>
      </div>

      <div className="admin-status-bar">
        <span className={apiStatus.startsWith('api') ? 'admin-status-bar__ok' : 'admin-status-bar__warn'}>
          데이터: {apiStatus === 'api' ? 'API · Supabase' : apiStatus === 'api-readonly' ? 'API (읽기)' : 'localStorage'}
        </span>
        {!isAdmin ? <span className="admin-status-bar__warn">ADMIN 로그인 시 저장·노출 변경</span> : null}
      </div>

      {listError ? <div className="admin-alert admin-alert--error">{listError}</div> : null}

      <div className={`admin-table-wrap admin-table-wrap--products${listLoading ? ' is-loading' : ''}`}>
        {listLoading ? <AdminLoading label="상품 목록 불러오는 중…" overlay /> : null}
        <table className="admin-table admin-table--products">
          <colgroup>
            <col className="admin-table__col-ref" />
            <col className="admin-table__col-name" />
            <col className="admin-table__col-price" />
            <col className="admin-table__col-thumb" />
            <col className="admin-table__col-open" />
            <col className="admin-table__col-preorder" />
            <col className="admin-table__col-visible" />
            <col className="admin-table__col-actions" />
          </colgroup>
          <thead>
            <tr>
              <th>REF</th>
              <th>상품명</th>
              <th>가격</th>
              <th>이미지</th>
              <th>오픈</th>
              <th>프리오더</th>
              <th>노출</th>
              <th className="admin-table__th-actions">편집</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={p.visible === false ? 'is-hidden' : ''}>
                <td className="admin-table__mono">{p.ref}</td>
                <td>
                  <div className="admin-table__name">
                    <span className="admin-table__name-text">{p.name}</span>
                    {p.stockNew ? <span className="admin-badge">NEW</span> : null}
                  </div>
                </td>
                <td className="admin-table__price"><PriceCell n={p.price} /></td>
                <td className="admin-table__muted admin-table__center">
                  {(p.images?.length || p.imageUrl) ? `${p.images?.length || 1}장` : '—'}
                </td>
                <td className="admin-table__status">
                  {p.publishAt
                    ? (p.published ? '공개됨' : `${p.showBeforeOpen ? '미리보기' : '대기'} ${toDatetimeLocal(p.publishAt)}`)
                    : '즉시'}
                </td>
                <td className="admin-table__status">
                  {p.preOrder
                    ? (p.preOrderActive
                      ? '접수중'
                      : p.preOrderEndAt && new Date(p.preOrderEndAt) < new Date()
                        ? '종료'
                        : `예약 ${toDatetimeLocal(p.preOrderStartAt)}`)
                    : '—'}
                </td>
                <td className="admin-table__center">
                  <button
                    type="button"
                    className={`admin-visibility-btn ${p.visible !== false ? 'is-on' : 'is-off'}`}
                    disabled={togglingId === p.idx || (!isAdmin && apiStatus.startsWith('api'))}
                    onClick={() => toggleVisibility(p)}
                    title={p.visible !== false ? '클릭하여 숨김' : '클릭하여 노출'}
                  >
                    {togglingId === p.idx ? '…' : p.visible !== false ? '노출' : '숨김'}
                  </button>
                </td>
                <td className="admin-table__actions">
                  <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(`${ADMIN_BASE}/products/${p.idx}`)}>편집</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
