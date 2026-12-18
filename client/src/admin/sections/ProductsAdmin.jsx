import { useState, useEffect, useCallback, useRef } from 'react';
import { navigate } from '../../hooks/useRoute';
import {
  getAdminState,
  updateAdminState,
  cacheApiSnapshot,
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
  apiAdminDeleteProductImage,
  productToApiBody,
  apiFetchProducts,
  toDatetimeLocal,
  normalizeProductImages,
  splitProductImages,
  normalizeSizeRows,
  sizeRowsFromProduct,
  IMAGE_ROLE_DETAIL,
  IMAGE_ROLE_GALLERY,
} from '../../api/catalogApi';
import { apiAdminCollections } from '../../api/commerceApi';
import { useAuth } from '../../context/Auth';
import { shopProductPath } from '../../lib/productRoutes';
import { AdminChip, AdminLoading, AdminPill, AdminSearch, AdminSwitch, CompactField, FeLink, PriceCell, ToggleRow } from '../components';
import { fmtPrice } from '../../data';
import { AdminSplit } from '../AdminSplit';
import { ADMIN_BASE } from '../features';
import { useAdminHeader } from '../chrome';
import ProductImageLists from './ProductImageLists';
import { useAdminLiveRevision } from '../useAdminLive';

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
  sizeRows: [{ label: 'One', quantity: 1, additionalPrice: 0, unlimited: false }],
  materials: [],
  gemstones: [],
  publishAt: '',
  preOrder: false,
  preOrderStartAt: '',
  preOrderEndAt: '',
  showBeforeOpen: false,
  engravingEnabled: false,
  adminOnly: false,
  sortOrder: 0,
  weightNote: '',
  originCountry: '',
  manufacturer: '',
  wearCaution: '',
  gemGrade: '',
  warrantyNote: '',
  qualityGuarantee: '',
};

function initForm(product) {
  const images = normalizeProductImages(product);
  return {
    ...NEW_PRODUCT,
    ...product,
    visible: product?.visible !== false,
    images,
    sizeRows: sizeRowsFromProduct(product),
    publishAt: product?.publishAt ? toDatetimeLocal(product.publishAt) : '',
    preOrder: !!product?.preOrder,
    preOrderStartAt: product?.preOrderStartAt ? toDatetimeLocal(product.preOrderStartAt) : '',
    preOrderEndAt: product?.preOrderEndAt ? toDatetimeLocal(product.preOrderEndAt) : '',
    showBeforeOpen: !!product?.showBeforeOpen,
    engravingEnabled: product?.engravingEnabled === true,
    adminOnly: product?.adminOnly === true,
    sortOrder: Number(product?.sortOrder) || 0,
  };
}

export default function ProductsAdmin({ editId }) {
  const { isAdmin, ready } = useAuth();
  const [products, setProducts] = useState([]);
  const [apiStatus, setApiStatus] = useState('loading');
  const [listLoading, setListLoading] = useState(true);
  const [saveError, setSaveError] = useState('');
  const [uploadingSlot, setUploadingSlot] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [listError, setListError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [prodView, setProdView] = useState('all');
  const [prodQuery, setProdQuery] = useState('');
  const [prodCat, setProdCat] = useState('all');
  const fallback = getAdminState();
  const [collections, setCollections] = useState(() => fallback.collections || []);
  const editing = editId && editId !== 'new'
    ? products.find((p) => String(p.idx) === String(editId) || p.id === editId)
      || (apiStatus === 'local' ? fallback.products.find((p) => String(p.idx) === String(editId) || p.id === editId) : null)
    : null;
  const [form, setForm] = useState(null);
  const savedIdx = useRef(null);
  const saveLock = useRef(false);
  const createLock = useRef(null);
  const formRoute = useRef(editId);
  const listLoaded = useRef(false);
  const formRef = useRef(null);
  formRef.current = form;

  useAdminHeader({
    count: editId ? '' : `${products.length}개`,
    primaryLabel: editId ? (savingProduct ? '저장 중…' : '저장') : '+ 새 상품',
    primaryAction: editId
      ? () => {
        if (!saveLock.current) document.getElementById('admin-product-form')?.requestSubmit();
      }
      : () => navigate(`${ADMIN_BASE}/products/new`),
  });

  const loadProducts = useCallback(async () => {
    if (!listLoaded.current) setListLoading(true);
    try {
      if (isAdmin) {
        try {
          const [data, cols] = await Promise.all([
            apiAdminProducts(),
            apiAdminCollections().catch(() => getAdminState().collections || []),
          ]);
          setProducts(data);
          setCollections(cols);
          setApiStatus('api');
          cacheApiSnapshot({ products: data, collections: cols });
          return;
        } catch {
          /* fallback */
        }
      }
      try {
        const data = await apiFetchProducts();
        setProducts(data);
        setCollections(getAdminState().collections || []);
        setApiStatus('api-readonly');
        cacheApiSnapshot({ products: data });
      } catch {
        const local = getAdminState();
        setProducts(local.products);
        setCollections(local.collections || []);
        setApiStatus('local');
      }
    } finally {
      listLoaded.current = true;
      setListLoading(false);
    }
  }, [isAdmin]);

  const formDirty = !!form && JSON.stringify(form) !== JSON.stringify(initForm(editing || NEW_PRODUCT));
  const liveRevision = useAdminLiveRevision(formDirty);
  useEffect(() => { loadProducts(); }, [loadProducts, liveRevision]);

  useEffect(() => {
    if (formRoute.current !== editId) {
      formRoute.current = editId;
      savedIdx.current = null;
    }
    if (editId === 'new') {
      if (savedIdx.current != null) return;
      setForm(initForm({ ...NEW_PRODUCT }));
      return;
    }
    if (editing) {
      savedIdx.current = editing.idx ?? null;
      setForm(initForm(editing));
      return;
    }
    setForm(null);
  }, [editId, editing]);

  const syncLocalStore = (list) => {
    cacheApiSnapshot({ products: list });
    window.dispatchEvent(new CustomEvent('marcob-catalog-refresh'));
  };

  const buildPayload = (raw) => {
    const p = { ...raw };
    p.kind = kindFromCategory(p.cat);
    p.tone = p.tone || 'bone';
    p.sizeRows = normalizeSizeRows(raw.sizeRows);
    p.sizes = p.sizeRows;
    p.images = (raw.images || []).filter((img) => img.url).map(({ url, ratio, label, role }) => ({
      url, ratio: ratio || 'auto', label: label || '', role: role === IMAGE_ROLE_DETAIL ? IMAGE_ROLE_DETAIL : IMAGE_ROLE_GALLERY,
    }));
    p.imageUrl = p.images.find((img) => img.role !== IMAGE_ROLE_DETAIL)?.url || '';
    return p;
  };

  const persistImages = (nextForm) => {
    if (!isAdmin || !apiStatus.startsWith('api') || nextForm.idx == null) return;
    const p = buildPayload(nextForm);
    apiAdminUpdateProduct(nextForm.idx, productToApiBody(p))
      .then(() => window.dispatchEvent(new CustomEvent('marcob-catalog-refresh')))
      .catch((err) => setSaveError(err.message));
  };

  const applyImageLists = (mutator, persist = true) => {
    setForm((f) => {
      const { gallery, details } = splitProductImages(f);
      const changed = mutator(gallery, details);
      if (changed === false) return f;
      const next = {
        ...f,
        images: [...gallery, ...details],
        imageUrl: gallery[0]?.url || '',
      };
      if (persist) persistImages(next);
      return next;
    });
  };

  const claimCreate = (body) => {
    if (savedIdx.current != null) return Promise.resolve(savedIdx.current);
    if (createLock.current) return createLock.current;
    const creating = (async () => {
      const created = await apiAdminCreateProduct(body);
      savedIdx.current = created.idx;
      setForm((f) => (f ? { ...f, idx: created.idx, id: created.id } : f));
      await loadProducts();
      return created.idx;
    })();
    createLock.current = creating;
    creating.finally(() => {
      if (createLock.current === creating) createLock.current = null;
    });
    return creating;
  };

  const releaseSave = () => {
    saveLock.current = false;
    setSavingProduct(false);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (saveLock.current) return;
    saveLock.current = true;
    setSavingProduct(true);
    setSaveError('');
    const p = buildPayload(form);
    if (p.preOrder) {
      if (!p.preOrderStartAt || !p.preOrderEndAt) {
        setSaveError('프리오더 상품은 접수 시작·종료 시각을 모두 입력하세요.');
        releaseSave();
        return;
      }
      if (new Date(p.preOrderEndAt) <= new Date(p.preOrderStartAt)) {
        setSaveError('프리오더 종료 시각은 시작 시각보다 뒤여야 합니다.');
        releaseSave();
        return;
      }
    }
    if (isAdmin && apiStatus.startsWith('api')) {
      try {
        const body = productToApiBody(p);
        const priorIdx = savedIdx.current ?? form.idx ?? editing?.idx ?? null;
        const pendingCreate = createLock.current;
        let idx = priorIdx;
        if (idx == null) {
          idx = await claimCreate(body);
          if (pendingCreate) {
            const latest = productToApiBody(buildPayload(formRef.current));
            delete latest.images;
            delete latest.imageUrl;
            await apiAdminUpdateProduct(idx, latest);
          }
        } else {
          await apiAdminUpdateProduct(idx, body);
        }
        await loadProducts();
        syncLocalStore(await apiFetchProducts().catch(() => products));
        navigate(`${ADMIN_BASE}/products`);
      } catch (err) {
        setSaveError(err.message);
      } finally {
        releaseSave();
      }
      return;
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
    releaseSave();
  };

  const deleteProduct = async (idx) => {
    if (!window.confirm('이 상품을 삭제할까요?')) return;
    if (isAdmin && apiStatus.startsWith('api')) {
      try {
        await apiAdminDeleteProduct(idx);
        await loadProducts();
        syncLocalStore(await apiFetchProducts().catch(() => products.filter((x) => x.idx !== idx)));
      } catch (err) {
        const message = err.message || '삭제에 실패했습니다.';
        setSaveError(message);
        setListError(message);
        return;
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
      throw new Error('이미지 업로드는 API 서버가 연결된 뒤에 사용할 수 있습니다. EC2에서 docker compose가 떠 있는지 확인하세요.');
    }

    const body = productToApiBody(p);
    const existingIdx = savedIdx.current ?? form.idx;
    if (existingIdx != null) {
      await apiAdminUpdateProduct(existingIdx, body);
      return existingIdx;
    }
    return claimCreate(body);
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

  const onImagePick = async (role, e) => {
    const files = [...(e.target.files || [])].filter((file) => file.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length || !form) return;
    if (!isAdmin) {
      setSaveError('이미지 업로드는 ADMIN 로그인 후 사용할 수 있습니다.');
      return;
    }
    setUploadingSlot(role);
    setUploadProgress({ done: 0, total: files.length });
    setSaveError('');
    try {
      const idx = await ensureProductForUpload();
      const failed = [];
      for (let i = 0; i < files.length; i += 1) {
        setUploadProgress({ done: i + 1, total: files.length });
        try {
          const res = await apiAdminUploadProductImage(idx, files[i], { role });
          const images = normalizeProductImages(res.product);
          setForm((f) => ({ ...f, images, imageUrl: res.imageUrl || f.imageUrl }));
        } catch (err) {
          failed.push(`${files[i].name}: ${err.message || '실패'}`);
        }
      }
      if (failed.length) {
        const ok = files.length - failed.length;
        setSaveError(ok
          ? `${ok}장 업로드됨. 실패 ${failed.length}장 — ${failed.join(' · ')}`
          : failed.join(' · '));
      }
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setUploadingSlot(null);
      setUploadProgress(null);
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
      findCollectionForProduct(collections, form),
    );
    const previewForm = {
      ...buildPayload(form),
      editionLabel: linkedEdition,
      imageUrl: form.images?.find((i) => i.url)?.url || form.imageUrl,
    };


    const bumpSize = (i, delta) => {
      const next = [...(form.sizeRows || [])];
      next[i] = { ...next[i], quantity: Math.max(0, (Number(next[i].quantity) || 0) + delta) };
      set('sizeRows', next);
    };
    const imageCount = (form.images || []).filter((img) => img.url).length + (form.imageUrl ? 1 : 0);
    const hasName = !!form.name?.trim();
    const hasImage = !!(form.images?.find((i) => i.url) || form.imageUrl);
    const hasSize = (form.sizeRows || []).some((r) => r.label?.trim());
    const checks = [
      { ok: hasName, text: hasName ? '상품명이 입력되었습니다' : '상품명을 입력하세요' },
      { ok: hasImage, text: hasImage ? '이미지가 등록되었습니다' : '목록 대표 이미지가 필요합니다' },
      { ok: hasSize, text: hasSize ? '사이즈가 준비되었습니다' : '사이즈를 한 개 이상 추가하세요' },
    ];

    const formFields = (
      <form id="admin-product-form" className="admin-form admin-form--product" onSubmit={saveProduct}>
        <div className="admin-filter-row">
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/products`)}>← 목록</button>
          <span style={{ fontSize: 12, color: '#666' }}>{form.ref || (editing ? form.id : '새 상품')}</span>
        </div>

        {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">기본 정보</span>
            <span className="admin-panel__hint">샵 목록과 상세에 바로 반영됩니다</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="상품명" span>
              <input className="admin-input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </CompactField>
            {form.idx != null ? (
              <CompactField label="상품 번호" note="자동">
                <input className="admin-input" value={form.idx} readOnly disabled />
              </CompactField>
            ) : null}
            <CompactField label="REF">
              <input className="admin-input" value={form.ref} onChange={(e) => set('ref', e.target.value)} placeholder="OBJ-R-014" />
            </CompactField>
            <CompactField label="가격 (KRW)">
              <input className="admin-input" type="number" min="0" max="1000000000" step="1" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
            </CompactField>
            <CompactField label="정렬" note="작을수록 앞">
              <input className="admin-input" type="number" value={form.sortOrder ?? 0} onChange={(e) => set('sortOrder', Number(e.target.value) || 0)} />
            </CompactField>
            <CompactField label="소속 에디션" note="컬렉션에서 배정" hint="에디션 관리에서 이 상품을 추가하세요">
              <input className="admin-input" value={linkedEdition || '미배정'} readOnly disabled />
            </CompactField>
            <CompactField label="카테고리">
              <select className="admin-input" value={form.cat} onChange={(e) => set('cat', e.target.value)}>
                {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </CompactField>
            <CompactField label="기본 재질 설명" hint="재질 옵션이 없을 때 사용합니다">
              <input className="admin-input" value={form.mat || ''} onChange={(e) => set('mat', e.target.value)} maxLength={255} required />
            </CompactField>
          </div>
        </section>

        {[
          ['materials', '재질 선택 옵션', 'Silver / Gold'],
          ['gemstones', '보석 선택 옵션', '없음 / Diamond'],
        ].map(([key, title, placeholder]) => (
          <section className="admin-panel" key={key}>
            <div className="admin-panel__head"><span className="admin-panel__title">{title}</span><span className="admin-panel__hint">기본가격 + 재질 + 사이즈 + 보석 추가금</span></div>
            <div className="admin-panel__body" style={{ display: 'grid', gap: 12 }}>
              <p style={{ fontSize: 12 }}>이름과 추가금(0원 가능)을 입력하세요. 보석을 선택 사항으로 두려면 ‘없음 / 0원’을 추가하세요.</p>
              {(form[key] || []).map((row, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(100px, 1fr) minmax(90px, 1fr) auto', gap: 8 }}>
                  <input className="admin-input" aria-label={`${title} 이름 ${i + 1}`} maxLength={120} required placeholder={placeholder} value={row.label}
                    onChange={(e) => set(key, form[key].map((r, j) => j === i ? { ...r, label: e.target.value } : r))} />
                  <input className="admin-input" aria-label={`${title} 추가금 ${i + 1}`} type="number" min="0" max="1000000000" step="1" required value={row.additionalPrice || 0}
                    onChange={(e) => set(key, form[key].map((r, j) => j === i ? { ...r, additionalPrice: Number(e.target.value) } : r))} />
                  <button type="button" className="admin-btn" aria-label={`${title} 삭제 ${i + 1}`} onClick={() => set(key, form[key].filter((_, j) => j !== i))}>×</button>
                </div>
              ))}
              <button type="button" className="admin-btn" onClick={() => set(key, [...(form[key] || []), { label: '', additionalPrice: 0 }])}>+ 옵션 추가</button>
            </div>
          </section>
        ))}

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">상품정보고시</span>
            <span className="admin-panel__hint">비우면 기본 문구</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="중량" note="비우면 피스별 상이" span>
              <input
                className="admin-input"
                value={form.weightNote || ''}
                onChange={(e) => set('weightNote', e.target.value)}
                placeholder="수작업 소량 제작으로 피스별 상이, 문의"
              />
            </CompactField>
            <CompactField label="제조자">
              <input
                className="admin-input"
                value={form.manufacturer || ''}
                onChange={(e) => set('manufacturer', e.target.value)}
                placeholder="Atelier Marcob., Seoul"
              />
            </CompactField>
            <CompactField label="제조국">
              <input
                className="admin-input"
                value={form.originCountry || ''}
                onChange={(e) => set('originCountry', e.target.value)}
                placeholder="대한민국"
              />
            </CompactField>
            <CompactField label="등급" note="보석 없으면 해당 없음">
              <input
                className="admin-input"
                value={form.gemGrade || ''}
                onChange={(e) => set('gemGrade', e.target.value)}
                placeholder="해당 없음"
              />
            </CompactField>
            <CompactField label="보증서">
              <input
                className="admin-input"
                value={form.warrantyNote || ''}
                onChange={(e) => set('warrantyNote', e.target.value)}
                placeholder="별도 보증서 미동봉"
              />
            </CompactField>
            <CompactField label="품질보증">
              <input
                className="admin-input"
                value={form.qualityGuarantee || ''}
                onChange={(e) => set('qualityGuarantee', e.target.value)}
                placeholder="24개월 무상 재폴리싱 1회"
              />
            </CompactField>
            <CompactField label="착용 주의" span>
              <textarea
                className="admin-input"
                rows={3}
                value={form.wearCaution || ''}
                onChange={(e) => set('wearCaution', e.target.value)}
                placeholder="금속 알레르기·화학물질·수분…"
                style={{ resize: 'vertical' }}
              />
            </CompactField>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">사이즈 · 재고</span>
            <span className="admin-panel__hint">0이면 품절 표시</span>
          </div>
          <div className="admin-size-editor">
            {(form.sizeRows || []).map((row, i) => (
              <div key={i} className="admin-size-editor__row">
                <label className="admin-size-field">
                  <span>사이즈</span>
                  <input
                    className="admin-input"
                    value={row.label}
                    onChange={(e) => {
                      const next = [...form.sizeRows];
                      next[i] = { ...next[i], label: e.target.value };
                      set('sizeRows', next);
                    }}
                    placeholder="8 / M / One"
                    aria-label="사이즈 이름"
                    maxLength={32}
                    required
                  />
                </label>
                <label className="admin-size-field">
                  <span>추가금 (원)</span>
                  <input
                    className="admin-input"
                    type="number"
                    min="0"
                    max="1000000000"
                    step="1"
                    value={row.additionalPrice || 0}
                    onChange={(e) => set('sizeRows', form.sizeRows.map((r, j) => j === i ? { ...r, additionalPrice: Number(e.target.value) } : r))}
                  />
                </label>
                <label className="admin-size-field admin-size-field--check">
                  <span>재고</span>
                  <span className="admin-size-check">
                    <input type="checkbox" checked={!!row.unlimited} onChange={(e) => set('sizeRows', form.sizeRows.map((r, j) => j === i ? { ...r, unlimited: e.target.checked } : r))} />
                    주문제작 · 무한
                  </span>
                </label>
                <label className="admin-size-field">
                  <span>수량</span>
                  <div className="admin-size-editor__stepper">
                    <button type="button" disabled={row.unlimited} onClick={() => bumpSize(i, -1)}>−</button>
                    <input
                      value={row.quantity}
                      disabled={row.unlimited}
                      aria-label="유한 재고 수량"
                      onChange={(e) => {
                        const next = [...form.sizeRows];
                        next[i] = { ...next[i], quantity: Math.max(0, Number(e.target.value) || 0) };
                        set('sizeRows', next);
                      }}
                    />
                    <button type="button" disabled={row.unlimited} onClick={() => bumpSize(i, 1)}>+</button>
                  </div>
                </label>
                <button
                  type="button"
                  className="admin-btn admin-btn--sm admin-size-editor__remove"
                  disabled={(form.sizeRows || []).length <= 1}
                  onClick={() => set('sizeRows', form.sizeRows.filter((_, j) => j !== i))}
                  title="삭제"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-btn"
              style={{ alignSelf: 'flex-start', borderStyle: 'dashed' }}
              onClick={() => set('sizeRows', [...(form.sizeRows || []), { label: '', quantity: 1, additionalPrice: 0, unlimited: false }])}
            >
              + 사이즈 추가
            </button>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">노출 · 오픈</span>
          </div>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <ToggleRow on={!!form.stockNew} onClick={() => set('stockNew', !form.stockNew)} label="NEW 배지" hint="샵 카드에 NEW를 표시합니다. 대시보드에서 새상품 표시를 켜면 메인 NEW에도 나옵니다." />
            <ToggleRow on={form.visible !== false} onClick={() => set('visible', form.visible === false)} label="샵 목록 노출" hint="끄면 샵에서 숨깁니다" />
            <ToggleRow on={form.adminOnly === true} onClick={() => set('adminOnly', form.adminOnly !== true)} label="어드민 only" hint="로그인한 관리자만 샵에서 보고 구매할 수 있습니다. 샵 목록 노출은 켜 두세요. 다른 고객의 목록, 상세, 검색에는 나오지 않습니다." />
            <ToggleRow on={!!form.showBeforeOpen} onClick={() => set('showBeforeOpen', !form.showBeforeOpen)} label="오픈 전 미리보기" hint="오픈 전에도 카운트다운과 함께 노출합니다" />
            <ToggleRow on={form.engravingEnabled === true} onClick={() => set('engravingEnabled', form.engravingEnabled !== true)} label="이니셜 옵션" hint="켜면 상품 상세에 이니셜 입력란이 나옵니다" />
            <CompactField label="오픈 예약" note="비우면 즉시 판매" hint="오픈 시각까지 구매 불가. 오픈 전 미리보기를 켜면 카운트다운과 함께 노출됩니다.">
              <input type="datetime-local" value={form.publishAt || ''} onChange={(e) => set('publishAt', e.target.value)} />
            </CompactField>
            <div className="admin-panel" style={{ borderStyle: form.preOrder ? 'solid' : 'dashed' }}>
              <div className="admin-panel__body">
                <ToggleRow on={!!form.preOrder} onClick={() => set('preOrder', !form.preOrder)} label="프리오더 상품" hint="접수 기간에만 예약 구매를 받습니다" />
                {form.preOrder ? (
                  <div className="admin-field-grid" style={{ padding: '12px 0 0' }}>
                    <CompactField label="접수 시작">
                      <input type="datetime-local" value={form.preOrderStartAt || ''} onChange={(e) => set('preOrderStartAt', e.target.value)} required />
                    </CompactField>
                    <CompactField label="접수 종료">
                      <input type="datetime-local" value={form.preOrderEndAt || ''} onChange={(e) => set('preOrderEndAt', e.target.value)} required />
                    </CompactField>
                    <span className="admin-compact-field__hint" style={{ gridColumn: '1 / -1' }}>종료 시각 이후에는 구매·예약이 불가합니다.</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">상품 이미지</span>
            <span className="admin-panel__hint">첫 번째가 목록 대표 · {imageCount}장 · 여러 장 선택 가능</span>
          </div>
          <ProductImageLists
            gallery={splitProductImages(form).gallery}
            details={splitProductImages(form).details}
            uploading={uploadingSlot}
            uploadProgress={uploadProgress}
            disabled={!form.name?.trim()}
            onBlocked={() => {
              setSaveError('상품명을 먼저 입력한 뒤 이미지를 추가하세요.');
              document.querySelector('#admin-product-form input.admin-input')?.focus();
            }}
            onAdd={onImagePick}
            onRemove={async (role, index) => {
              const { gallery, details } = splitProductImages(form);
              const list = role === IMAGE_ROLE_DETAIL ? details : gallery;
              const target = list[index];
              if (isAdmin && form.idx != null && target?.url) {
                try {
                  const res = await apiAdminDeleteProductImage(form.idx, target.url);
                  const images = normalizeProductImages(res.product);
                  setForm((f) => ({
                    ...f,
                    images,
                    imageUrl: images.find((img) => img.role !== IMAGE_ROLE_DETAIL)?.url || '',
                  }));
                  return;
                } catch (err) {
                  setSaveError(err.message || '이미지 삭제에 실패했습니다.');
                  return;
                }
              }
              applyImageLists((galleryList, detailList) => {
                const rows = role === IMAGE_ROLE_DETAIL ? detailList : galleryList;
                rows.splice(index, 1);
              });
            }}
            onMove={(role, index, dir) => {
              applyImageLists((gallery, details) => {
                const list = role === IMAGE_ROLE_DETAIL ? details : gallery;
                const next = index + dir;
                if (next < 0 || next >= list.length) return false;
                const tmp = list[index];
                list[index] = list[next];
                list[next] = tmp;
                return true;
              });
            }}
            onLabel={(role, index, label) => {
              applyImageLists((gallery, details) => {
                const list = role === IMAGE_ROLE_DETAIL ? details : gallery;
                list[index] = { ...list[index], label };
              }, false);
            }}
            onLabelCommit={() => persistImages(form)}
          />
        </section>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={savingProduct}>
            {savingProduct ? '저장 중…' : '저장'}
          </button>
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/products`)}>취소</button>
          {editing ? <FeLink route={shopProductPath(editing)} label="FE 상세 보기" /> : null}
          {editing ? (
            <button type="button" className="admin-btn admin-btn--danger" onClick={() => deleteProduct(editing.idx)}>삭제</button>
          ) : null}
        </div>
      </form>
    );

    const previewExtras = (
      <div className="admin-panel" style={{ marginTop: 12 }}>
        <div className="admin-check-list">
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>저장 전 확인</div>
          {checks.map((c) => (
            <div key={c.text} className="admin-check-item">
              <span className={`admin-check-item__icon ${c.ok ? 'is-ok' : 'is-warn'}`}>{c.ok ? '✓' : '!'}</span>
              <span>{c.text}</span>
            </div>
          ))}
          <div className="admin-check-item">
            <span className="admin-check-item__icon is-ok">₩</span>
            <span>{fmtPrice(form.price || 0)}</span>
          </div>
        </div>
      </div>
    );

    return (
      <AdminSplit data={previewForm} previewVariant="product" previewLabel="상세 페이지 미리보기" extra={previewExtras}>
        {formFields}
      </AdminSplit>
    );
  }

  const stockOf = (p) => p.sizes?.some((s) => s.unlimited) ? '∞' : (p.sizes || []).reduce((a, s) => a + (Number(s.quantity) || 0), 0);
  const visibleProducts = products.filter((p) => {
    if (prodCat !== 'all' && p.cat !== prodCat) return false;
    if (prodView === 'hidden' && p.visible !== false) return false;
    if (prodView === 'visible' && p.visible === false) return false;
    if (prodView === 'scheduled' && !p.publishAt) return false;
    if (prodView === 'new' && !p.stockNew) return false;
    const q = prodQuery.trim().toLowerCase();
    if (q && !`${p.name} ${p.ref}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const viewCounts = {
    all: products.length,
    visible: products.filter((p) => p.visible !== false).length,
    hidden: products.filter((p) => p.visible === false).length,
    scheduled: products.filter((p) => p.publishAt).length,
    new: products.filter((p) => p.stockNew).length,
  };

  return (
    <div className="admin-product-workspace">
      <div className="admin-filter-row">
        <AdminChip active={prodView === 'all'} count={viewCounts.all} onClick={() => setProdView('all')}>전체</AdminChip>
        <AdminChip active={prodView === 'visible'} count={viewCounts.visible} onClick={() => setProdView('visible')}>노출</AdminChip>
        <AdminChip active={prodView === 'hidden'} count={viewCounts.hidden} onClick={() => setProdView('hidden')}>숨김</AdminChip>
        <AdminChip active={prodView === 'scheduled'} count={viewCounts.scheduled} onClick={() => setProdView('scheduled')}>오픈 예약</AdminChip>
        <AdminChip active={prodView === 'new'} count={viewCounts.new} onClick={() => setProdView('new')}>NEW</AdminChip>
      </div>

      {listError ? <div className="admin-alert admin-alert--error">{listError}</div> : null}

      <div className={`admin-panel${listLoading ? ' is-loading' : ''}`} style={{ position: 'relative' }}>
        <div className="admin-toolbar">
          <AdminSearch value={prodQuery} onChange={setProdQuery} placeholder="상품명 · REF 검색" />
          <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} style={{ height: 32, border: '1px solid rgba(0,0,0,.12)', borderRadius: 6, fontSize: 12 }}>
            <option value="all">전체 카테고리</option>
            {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ fontSize: 11.5, color: '#666' }}>{prodQuery ? `"${prodQuery}" 결과 ${visibleProducts.length}개` : `${visibleProducts.length}개`}</span>
        </div>
        {listLoading ? <AdminLoading label="상품 목록 불러오는 중…" overlay /> : null}
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table" style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th>상품</th>
                <th style={{ textAlign: 'right' }}>가격</th>
                <th style={{ textAlign: 'right' }}>재고</th>
                <th>이미지</th>
                <th>오픈</th>
                <th style={{ textAlign: 'center' }}>노출</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((p) => {
                const stock = stockOf(p);
                const thumb = p.imageUrl || p.images?.[0]?.url;
                return (
                  <tr key={p.id} className={p.visible === false ? 'is-hidden' : ''}>
                    <td>
                      <div className="admin-prod-cell">
                        {thumb ? <img src={thumb} alt="" className="admin-prod-swatch" /> : <span className="admin-prod-swatch" />}
                        <span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="admin-prod-cell__name">{p.name}</span>
                            {p.stockNew ? <AdminPill kind="ink">NEW</AdminPill> : null}
                            {p.adminOnly ? <AdminPill kind="plain">어드민 only</AdminPill> : null}
                          </span>
                          <span className="admin-prod-cell__meta">{p.ref} · {p.cat}</span>
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}><PriceCell n={p.price} /></td>
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: stock <= 2 ? 700 : 500, color: stock <= 2 ? '#8A4B12' : undefined }}>{stock}</td>
                    <td style={{ fontSize: 11.5, color: '#333' }}>{(p.images?.length || p.imageUrl) ? `${p.images?.length || 1}장` : '없음'}</td>
                    <td style={{ fontSize: 11.5 }}>
                      {p.publishAt
                        ? <AdminPill kind="plain">{p.published ? '공개됨' : toDatetimeLocal(p.publishAt)}</AdminPill>
                        : <span style={{ color: '#666' }}>즉시</span>}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <AdminSwitch
                        on={p.visible !== false}
                        onClick={() => toggleVisibility(p)}
                        title="클릭하여 전환 · 되돌리기 가능"
                      />
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(`${ADMIN_BASE}/products/${p.idx}`)}>편집</button>
                      <button type="button" className="admin-btn admin-btn--sm admin-btn--danger" style={{ marginLeft: 8 }} onClick={() => deleteProduct(p.idx)}>삭제</button>
                      <a href={shopProductPath(p)} style={{ marginLeft: 8, fontSize: 11.5, color: '#666' }} onClick={(e) => { e.preventDefault(); navigate(shopProductPath(p)); }}>FE ↗</a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visibleProducts.length === 0 && !listLoading ? <div className="admin-empty">조건에 맞는 상품이 없습니다.</div> : null}
        <div className="admin-toolbar" style={{ borderBottom: 'none', borderTop: '1px solid rgba(0,0,0,.08)' }}>
          <span style={{ fontSize: 11.5, color: '#666' }}>
            데이터: {apiStatus === 'api' ? 'API' : apiStatus === 'api-readonly' ? 'API (읽기)' : '폴백 (API 실패)'}
            {!isAdmin ? ' · ADMIN 로그인 시 저장·노출 변경' : ''}
          </span>
          <span style={{ marginLeft: 'auto', fontSize: 11.5, color: '#666' }}>노출 전환은 즉시 적용됩니다</span>
        </div>
      </div>
    </div>
  );
}
