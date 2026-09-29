import { useEffect, useMemo, useState } from 'react';
import { Reveal, Footer, ProductPhoto, Link, goLogin, navigate } from '../components';
import TermsViewer from '../components/TermsViewer';
import { SIZE_GUIDE } from '../content/sizeGuide';
import ProductThumbnail from '../components/ProductThumbnail';
import OpenCountdown from '../components/OpenCountdown';
import { fmtPrice, splitCollectionTitle } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/Auth';
import { getPdpMedia } from '../lib/pdpMedia';
import {
  canPurchase,
  getPurchasePhase,
  normalizeSizeStock,
  stockForSize,
} from '../lib/productAvailability';
import { useOpenCountdown } from '../hooks/useOpenCountdown';
import { applySeo, jsonLd, canonicalUrl, seoImage } from '../lib/seo';
import { getProductThumbnail } from '../api/catalogApi';
import { shopProductPath } from '../lib/productRoutes';
import PdpGallery from '../components/pdp/PdpGallery';
import PdpDetailStack from '../components/pdp/PdpDetailStack';
import PdpImage from '../components/pdp/PdpImage';
import { disclosureRows } from '../lib/productDisclosure';
import ProductOptionSelect from '../components/ProductOptionSelect';
import { configuredPrice, minimumConfiguredPrice } from '../lib/productOptions';
import { setBuyNowItem } from '../lib/buyNow';
import { hasEngraving, sanitizeEngraving } from '../lib/engraving';
import {
  apiAddToCart,
  apiAddWishlist,
  apiRemoveWishlist,
  apiGetWishlist,
} from '../api/commerceApi';

function pickDefaultSize(sizeStock) {
  const inStock = sizeStock.find((s) => (s.unlimited || s.quantity > 0));
  if (inStock) return inStock.label;
  return sizeStock[Math.floor(sizeStock.length / 2)]?.label || sizeStock[0]?.label || 'One';
}

export default function Detail({ id }) {
  const {
    products: PRODUCTS,
    settings,
    inventory,
    getProduct,
    getProductEditionLabel,
    getCollectionForProduct,
    catalogSource,
  } = useCatalog();
  const { user, ready } = useAuth();
  const product = getProduct(id);
  const editionLabel = product ? getProductEditionLabel(product) : '';
  const collection = product ? getCollectionForProduct(product) : null;
  const collectionTitleParts = collection ? splitCollectionTitle(collection.title) : null;
  const sizeStock = useMemo(() => (product ? normalizeSizeStock(product, inventory) : []), [product, inventory]);
  const [size, setSize] = useState(() => pickDefaultSize(sizeStock));
  const [material, setMaterial] = useState('');
  const [gemstone, setGemstone] = useState('');
  const selectedPrice = configuredPrice(product, { material, size, gemstone });
  const optionsSelected = (!product?.materials?.length || product.materials.some((o) => o.label === material))
    && (!product?.gemstones?.length || product.gemstones.some((o) => o.label === gemstone));
  const { phase, remainingMs } = useOpenCountdown(product);
  const selectedStock = stockForSize(product, size, inventory);
  const canBuy = canPurchase(product) && selectedStock > 0 && optionsSelected;
  const dDay = remainingMs > 0 ? Math.max(1, Math.ceil(remainingMs / 86400000)) : 0;

  const [wishlisted, setWishlisted] = useState(false);
  const [cartMsg, setCartMsg] = useState('');
  const [buyBusy, setBuyBusy] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [engraving, setEngraving] = useState('');

  useEffect(() => {
    setEngraving('');
    setMaterial(product?.materials?.[0]?.label || '');
    setGemstone(product?.gemstones?.[0]?.label || '');
  }, [product?.id]);

  useEffect(() => {
    setSize((current) => {
      if (sizeStock.some((row) => row.label === current && (row.unlimited || row.quantity > 0))) return current;
      return pickDefaultSize(sizeStock);
    });
  }, [product?.id, sizeStock]);

  useEffect(() => {
    if (!product || product.visible === false) {
      applySeo({ title: 'Piece not found', path: `/shop/${id}`, noindex: true });
      jsonLd(null);
      return;
    }
    const hasStock = sizeStock.some((row) => row.unlimited || row.quantity > 0);
    const offerAvailable = canPurchase(product) && hasStock;
    applySeo({
      title: product.name,
      description: `${product.name} — ${product.mat}. Hand-finished in Seoul by Marcob.`,
      path: `/shop/${product.idx ?? ''}`,
      image: seoImage(getProductThumbnail(product)?.url),
      type: 'product',
    });
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.ref,
      image: seoImage(getProductThumbnail(product)?.url),
      description: `A ${product.name}, cast in ${product.mat} and finished by hand.`,
      brand: { '@type': 'Brand', name: 'Marcob.' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'KRW',
        price: minimumConfiguredPrice(product),
        availability: offerAvailable ? (product.preOrder ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock') : 'https://schema.org/OutOfStock',
        url: canonicalUrl(`/shop/${product.idx ?? ''}`),
      },
    });
    return () => jsonLd(null);
  }, [product, sizeStock, id]);

  useEffect(() => {
    setCartMsg('');
    if (!ready || !user || !product || product.idx == null) {
      setWishlisted(false);
      return;
    }
    let cancelled = false;
    apiGetWishlist()
      .then((items) => {
        if (!cancelled) setWishlisted(items.some((it) => it.product?.idx === product.idx));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [ready, user, product?.idx]);

  const { hero, gallery, details } = getPdpMedia(product || {});
  const notesImage = details[0] || hero;
  const pairs = product
    ? PRODUCTS.filter((p) => p.id !== product.id && p.cat === product.cat).slice(0, 4)
    : [];

  const engravingValue = sanitizeEngraving(engraving).trim();

  const setEngravingFromInput = (raw, composingNow) => {
    if (composingNow) {
      setEngraving(String(raw ?? '').slice(0, 12));
      return;
    }
    setEngraving(sanitizeEngraving(raw));
  };

  const addToCart = async () => {
    if (!canBuy || product.idx == null) return;
    setBuyBusy(true);
    setCartMsg('');
    try {
      await apiAddToCart({
        productIdx: product.idx,
        size,
        material: material || undefined,
        gemstone: gemstone || undefined,
        quantity: 1,
        engraving: product.engravingEnabled === true ? (engravingValue || undefined) : undefined,
      });
      window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
      setCartMsg('장바구니에 담았습니다.');
    } catch (err) {
      setCartMsg(err.message || '담기에 실패했습니다.');
    } finally {
      setBuyBusy(false);
    }
  };

  const buyNow = () => {
    if (!canBuy || product.idx == null) return;
    setBuyNowItem({
      productIdx: product.idx,
      size,
      material: material || undefined,
      gemstone: gemstone || undefined,
      quantity: 1,
      productName: product.name,
      price: selectedPrice,
      engraving: product.engravingEnabled === true ? (engravingValue || undefined) : undefined,
    });
    navigate('/checkout');
  };

  const toggleWishlist = async () => {
    if (product.idx == null) return;
    if (!user) { goLogin(); return; }
    setWishBusy(true);
    try {
      if (wishlisted) {
        await apiRemoveWishlist(product.idx);
        setWishlisted(false);
      } else {
        await apiAddWishlist(product.idx);
        setWishlisted(true);
      }
    } catch {
      /* ignore — UI state stays as-is on failure */
    } finally {
      setWishBusy(false);
    }
  };

  if (!product) {
    if (catalogSource === 'loading') {
      return (
        <main className="page-enter">
          <section style={{ padding: 'calc(var(--nav-h) + 120px) var(--gx)' }}>
            <p className="eyebrow">Loading…</p>
          </section>
        </main>
      );
    }
    return (
      <main className="page-enter">
        <section style={{ padding: 'calc(var(--nav-h) + 120px) var(--gx)', textAlign: 'center' }}>
          <div className="eyebrow" style={{ marginBottom: 24 }}>Shop</div>
          <h1 className="display" style={{ fontSize: 'clamp(40px, 8vw, 72px)', marginBottom: 20 }}>Piece not found</h1>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 40 }}>이 번호의 상품이 없거나 비공개입니다.</p>
          <Link className="btn ghost" to="/shop">Back to shop <span className="arr">→</span></Link>
        </section>
        <Footer />
      </main>
    );
  }

  const purchasePhase = getPurchasePhase(product);
  const reserveLabel = purchasePhase === 'pre-ended'
    ? 'Pre-order closed'
    : purchasePhase === 'pre-upcoming' || purchasePhase === 'open-upcoming'
      ? 'Opens soon'
      : product.preOrder
        ? 'Pre-order'
        : 'Place reservation';
  const mobileReserveLabel = reserveLabel === 'Place reservation' ? 'Reserve' : reserveLabel;

  return (
    <main className="page-enter pdp">
      <div className="pdp-crumb">
        <div className="eyebrow pdp-crumb__inner">
          <Link to="/shop">Shop</Link>
          <span className="pdp-crumb__sep">/</span>
          <Link to="/shop">{product.cat}</Link>
          <span className="pdp-crumb__sep">/</span>
          <span style={{ color: 'var(--ink)' }}>{product.name}</span>
        </div>
      </div>

      <section className="pdp-main">
        <PdpGallery product={product} editionLabel={editionLabel} gallery={gallery} />

        <aside className="pdp-buy">
          <div className="eyebrow" style={{ marginBottom: 18 }}>
            {product.idx != null ? `N° ${String(product.idx).padStart(3, '0')}` : product.ref}
            {' · '}
            {collection ? (
              <Link
                to={`/collections/${collection.id}`}
                style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                {editionLabel || collection.title}
              </Link>
            ) : (editionLabel || '—')}
          </div>
          <h1 className="display pdp-buy__title">
            {product.name.split(',').map((part, i, arr) => (
              <span key={i}>
                {i === arr.length - 1 && arr.length > 1
                  ? <span className="display-italic">,{part}</span>
                  : part}
              </span>
            ))}
          </h1>
          <div className="pdp-buy__ref">{product.ref} · {product.mat}</div>

          <p className="pdp-buy__lead">
            A {product.name.toLowerCase()}, cast in {product.mat.toLowerCase()} and finished entirely by hand. The surface carries small irregularities — the visible signature of the maker. Worn alone or stacked.
          </p>

          <div className="pdp-buy__price-row">
            <div className="eyebrow">Price</div>
            <div className="pdp-buy__price">{fmtPrice(selectedPrice)}</div>
          </div>

          {['pre-upcoming', 'pre-active', 'open-upcoming'].includes(phase) && dDay > 0 ? (
            <div className="eyebrow" style={{ marginBottom: 8, color: 'var(--pewter)' }}>{`D-${dDay}`}</div>
          ) : null}
          {['pre-upcoming', 'pre-active', 'open-upcoming'].includes(phase) ? (
            <OpenCountdown product={product} className="pdp-buy__countdown" />
          ) : null}
          {purchasePhase === 'pre-ended' ? (
            <div className="pdp-buy__badge eyebrow">Pre-order closed</div>
          ) : null}

          <div style={{ fontSize: 12, color: 'var(--ink-2)', marginBottom: 24 }} aria-live="polite">
            기본 {fmtPrice(product.price)} + 선택 옵션 {fmtPrice(selectedPrice - product.price)}
          </div>
          {product.materials?.length ? (
            <ProductOptionSelect id="pdp-material" label="1. 재질" options={product.materials} value={material} onChange={setMaterial} />
          ) : <div style={{ marginBottom: 20 }}><div className="eyebrow">Material</div>{product.mat}</div>}
          <ProductOptionSelect id="pdp-size" label="2. 사이즈" options={sizeStock} value={size} onChange={setSize} stock />
          <button type="button" className="auth-link" style={{ marginBottom: 20 }} onClick={() => setSizeGuideOpen(true)}>Find your size →</button>
          <ProductOptionSelect id="pdp-gemstone" label="3. 보석" options={product.gemstones} value={gemstone} onChange={setGemstone} />

          {product.engravingEnabled === true ? <div className="pdp-buy__engrave is-open">
            <div style={{ flex: 1, minWidth: 0 }}>
              <label className="eyebrow" htmlFor="pdp-engraving" style={{ display: 'block', marginBottom: 6 }}>
                Engraving
              </label>
              <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Complimentary · 12 characters, Latin only</div>
              <input
                id="pdp-engraving"
                className="pdp-buy__engrave-input"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={engraving}
                maxLength={12}
                placeholder="A.B. or 12.01"
                onChange={(e) => setEngravingFromInput(e.target.value, e.nativeEvent.isComposing)}
                onCompositionEnd={(e) => setEngraving(sanitizeEngraving(e.currentTarget.value))}
              />
              <div style={{ fontSize: 11, color: 'var(--pewter)', marginTop: 8, lineHeight: 1.5 }}>
                영문, 숫자, 공백, - . 만 가능합니다. 한글은 새기지 않습니다.
                {hasEngraving(engravingValue) ? ' 각인 상품은 단순 변심 교환·반품이 불가합니다.' : ''}
              </div>
            </div>
            {engravingValue ? (
              <button
                type="button"
                className="pdp-buy__engrave-btn"
                onClick={() => setEngraving('')}
              >
                Clear
              </button>
            ) : null}
          </div> : null}

          {settings.reservationEnabled !== false ? (
            <button
              className="btn dark"
              style={{ width: '100%', marginBottom: 12, opacity: canBuy ? 1 : 0.45 }}
              disabled={!canBuy || buyBusy}
              onClick={buyNow}
            >
              {canBuy ? 'Buy now' : reserveLabel} <span className="arr">→</span>
            </button>
          ) : null}
          {settings.bagEnabled !== false ? (
            <button
              className="btn ghost"
              style={{ width: '100%', opacity: canBuy ? 1 : 0.45 }}
              disabled={!canBuy || buyBusy}
              onClick={addToCart}
            >
              {buyBusy ? 'Adding…' : 'Add to bag'}
            </button>
          ) : null}
          {cartMsg ? (
            <p className="eyebrow" style={{ marginTop: 10, color: 'var(--pewter)' }}>{cartMsg}</p>
          ) : null}

          {collection ? (
            <Link
              className="auth-link"
              to={`/collections/${collection.id}`}
              style={{ marginTop: 16, fontSize: 12 }}
            >
              {editionLabel || collection.title} 세트 전체 구매 →
            </Link>
          ) : null}

          <button
            type="button"
            className="auth-link"
            style={{ marginTop: 16, fontSize: 12 }}
            disabled={wishBusy}
            onClick={toggleWishlist}
          >
            {wishlisted ? '♥ 위시리스트에서 제거' : '♡ 위시리스트에 추가'}
          </button>

          {product.idx != null ? (
            <button
              type="button"
              className="auth-link"
              style={{ marginTop: 12, fontSize: 12 }}
              onClick={() => {
                const dest = `/inquiry?productIdx=${product.idx}`;
                if (!user) goLogin(dest);
                else navigate(dest);
              }}
            >
              이 상품 문의하기
            </button>
          ) : null}

          <div className="pdp-buy__trust">
            {[
              { h: 'Made to order',  s: '14 business days' },
              { h: 'Atelier care',  s: 'One complimentary repolish within 24 months' },
              { h: 'Korea shipping', s: 'Free nationwide, including Jeju' },
              { h: 'Atelier visit',  s: 'By appointment' },
            ].map((x, i) => (
              <div key={i}>
                <div style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{x.h}</div>
                <div style={{ fontSize: 11, color: 'var(--pewter)' }}>{x.s}</div>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <PdpDetailStack product={product} details={details} />

      <section className="pdp-section">
        <div className="hr-strong" />
        <div className="pdp-strip">
          <div className="pdp-spec-grid">
            {[
              ['Material', product.mat],
              ['Edition', editionLabel || '—'],
              ['Reference', product.ref],
              product.idx != null ? ['No.', String(product.idx)] : null,
              ['Maker', 'Atelier Marcob., Seoul'],
              ['Cast', 'Lost-wax'],
            ].filter(Boolean).map(([k, v], i) => (
              <Reveal key={i} delay={i * 50}>
                <div className="pdp-spec-item">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>{k}</div>
                  <div className="pdp-spec-value">{v}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pdp-section" aria-labelledby="pdp-disclosure-title">
        <div className="hr-strong" />
        <div className="pdp-strip">
          <div className="pdp-disclosure-wrap">
            <h2 id="pdp-disclosure-title" className="eyebrow" style={{ marginBottom: 20 }}>상품정보제공고시</h2>
            <table className="pdp-disclosure">
              <tbody>
                {disclosureRows(product, { size, settings }).map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="pdp-section">
        <div className="hr-strong" />
        <div className="pdp-strip">
          <div className="pdp-notes">
            <Reveal>
              {collection ? (
                <>
                  <Link
                    className="display pdp-notes__title pdp-notes__set-link"
                    to={`/collections/${collection.id}`}
                  >
                    {collectionTitleParts.lead ? `${collectionTitleParts.lead} ` : null}
                    <span className="display-italic">{collectionTitleParts.italic}</span>
                  </Link>
                  <p className="pdp-notes__text">
                    {product.name}은 {collection.title} 세트에 포함된 피스입니다. 컬렉션에서 함께 구성된 피스를 보고 세트로 담을 수 있습니다.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="display pdp-notes__title">
                    On the hand of the maker.
                  </h3>
                  <p className="pdp-notes__text">
                    Each {product.name} is cast individually, then filed, brushed, and finished by Han at our atelier in Seongsu. The narrow profile sits flush against the finger, gathering a soft patina with wear. We do not polish to a mirror finish — we believe the small marks of process belong on the object.
                  </p>
                  <p className="pdp-notes__text">
                    Returned annually for re-finishing, the {product.name} remains as it was made: handed, quiet, particular.
                  </p>
                </>
              )}
            </Reveal>
            <Reveal delay={120}>
              {notesImage?.url ? (
                <PdpImage image={notesImage} alt={product.name} caption="Atelier" className="pdp-figure--notes" />
              ) : (
                <ProductPhoto tone="warm" kind={product.kind} refLabel="ATELIER" topR="HAND-FINISH" botL="SEONGSU" botR="SEOUL" ratio="4/5" />
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pdp-section pdp-section--pairs">
        <div className="hr-strong" />
        <div className="pdp-pairs-wrap">
          <div className="pdp-pairs">
            {pairs.slice(0, 4).map((p, i) => (
              <Reveal key={p.id + i} delay={i * 70}>
                <Link className="product-card" to={shopProductPath(p)}>
                  <ProductThumbnail product={p} tone={p.tone} kind={p.kind} ratio="4/5" />
                  <div className="product-info">
                    <div>
                      <div className="name">{p.name}</div>
                      <div className="ref">{p.ref}</div>
                    </div>
                    <div className="price">{fmtPrice(p.price)}</div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      <TermsViewer open={sizeGuideOpen} term={SIZE_GUIDE} onClose={() => setSizeGuideOpen(false)} />

      <div className="mobile-cta-bar">
        <div>
          <div className="eyebrow" style={{ fontSize: 9, marginBottom: 2 }}>{size} · {product.mat}</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>{fmtPrice(selectedPrice)}</div>
        </div>
        {settings.bagEnabled !== false ? (
          <button
            className="btn ghost"
            style={{ flex: 1, height: 48, opacity: canBuy ? 1 : 0.45 }}
            disabled={!canBuy || buyBusy}
            onClick={addToCart}
          >
            {buyBusy ? '…' : 'Bag'}
          </button>
        ) : null}
        {settings.reservationEnabled !== false ? (
          <button
            className="btn dark"
            style={{ flex: 1, height: 48, opacity: canBuy ? 1 : 0.45 }}
            disabled={!canBuy || buyBusy}
            onClick={buyNow}
          >
            {canBuy ? 'Buy now' : mobileReserveLabel} <span className="arr">→</span>
          </button>
        ) : null}
      </div>
    </main>
  );
}
