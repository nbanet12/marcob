import ProductOptionSelect from './ProductOptionSelect';
import { configuredPrice } from '../lib/productOptions';
import { useEffect, useMemo, useState } from 'react';
import { goLogin, navigate } from '../hooks/useRoute';
import { fmtPrice } from '../data';
import { useAuth } from '../context/Auth';
import { canPurchase, normalizeSizeStock, stockForSize } from '../lib/productAvailability';
import { apiAddToCart } from '../api/commerceApi';
import { setBuyNowItems } from '../lib/buyNow';

function defaultSize(product, inventory) {
  const rows = normalizeSizeStock(product, inventory);
  const inStock = rows.find((s) => (s.unlimited || s.quantity > 0));
  return inStock?.label || rows[0]?.label || 'One';
}

function allSizesOut(product, inventory) {
  const rows = normalizeSizeStock(product, inventory);
  return rows.length > 0 && rows.every((s) => (!s.unlimited && s.quantity <= 0));
}

export default function SetPurchasePanel({ products, inventory, collectionTitle }) {
  const { user } = useAuth();
  const all = products || [];
  const skipped = useMemo(
    () => all.filter((p) => !p?.idx || !canPurchase(p) || allSizesOut(p, inventory)),
    [all, inventory],
  );
  const buyable = useMemo(
    () => all.filter((p) => p?.idx != null && canPurchase(p) && !allSizesOut(p, inventory)),
    [all, inventory],
  );
  const [sizes, setSizes] = useState({});
  const [materials, setMaterials] = useState({});
  const [gemstones, setGemstones] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setSizes((prev) => {
      const next = { ...prev };
      buyable.forEach((p) => {
        if (!next[p.idx]) next[p.idx] = defaultSize(p, inventory);
      });
      return next;
    });
  }, [buyable, inventory]);

  if (all.length < 2) return null;

  const lines = buyable.map((p) => ({
    product: p,
    size: sizes[p.idx] || defaultSize(p, inventory),
    material: materials[p.idx] || p.materials?.[0]?.label || undefined,
    gemstone: gemstones[p.idx] || p.gemstones?.[0]?.label || undefined,
  }));
  const selectedOut = lines.some((line) => stockForSize(line.product, line.size, inventory) <= 0);
  const canBuySet = lines.length >= 2 && !selectedOut;
  const total = lines.reduce((sum, line) => sum + configuredPrice(line.product, line), 0);

  const requireLogin = () => {
    if (user) return false;
    goLogin();
    return true;
  };

  const addSetToBag = async () => {
    if (!canBuySet || requireLogin()) return;
    setBusy(true);
    setMsg('');
    try {
      for (const line of lines) {
        await apiAddToCart({ productIdx: line.product.idx, size: line.size, material: line.material, gemstone: line.gemstone, quantity: 1 });
      }
      window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
      setMsg(`세트 ${lines.length}점을 장바구니에 담았습니다.`);
    } catch (err) {
      setMsg(err.message || '세트 담기에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const buySetNow = () => {
    if (!canBuySet || requireLogin()) return;
    setBuyNowItems(lines.map((line) => ({
      productIdx: line.product.idx,
      size: line.size,
      material: line.material,
      gemstone: line.gemstone,
      quantity: 1,
      productName: line.product.name,
      price: configuredPrice(line.product, line),
    })));
    navigate('/checkout');
  };

  return (
    <section className="set-purchase">
      <div className="eyebrow" style={{ marginBottom: 12 }}>Set</div>
      <h2 className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 12 }}>
        {collectionTitle ? `${collectionTitle} ` : ''}
        <span className="display-italic">전체 구매.</span>
      </h2>
      <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 24, maxWidth: 520 }}>
        이 에디션의 구매 가능한 피스를 한 번에 담습니다. 피스마다 재질, 사이즈, 보석을 고른 뒤 장바구니 또는 바로 구매하세요.
      </p>
      {skipped.length ? (
        <p className="eyebrow" style={{ marginBottom: 16, color: 'var(--pewter)' }}>
          품절·미판매: {skipped.map((p) => p.name).join(', ')}
        </p>
      ) : null}
      {buyable.length < 2 ? (
        <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>구매 가능한 피스가 2점 미만이라 세트 구매를 열 수 없습니다.</p>
      ) : (
        <>
          <ul className="set-purchase__list">
            {lines.map((line) => {
              const rows = normalizeSizeStock(line.product, inventory);
              return (
                <li key={line.product.idx} className="set-purchase__row">
                  <div>
                    <div className="set-purchase__name">{line.product.name}</div>
                    <div className="eyebrow">{fmtPrice(configuredPrice(line.product, line))}</div>
                  </div>
                  <div style={{ flex: 1, maxWidth: 440 }}>
                    <ProductOptionSelect id={`set-material-${line.product.idx}`} label="재질" options={line.product.materials} value={line.material} onChange={(value) => setMaterials((old) => ({ ...old, [line.product.idx]: value }))} />
                    <ProductOptionSelect id={`set-size-${line.product.idx}`} label="사이즈" options={rows} value={line.size} onChange={(value) => setSizes((old) => ({ ...old, [line.product.idx]: value }))} stock />
                    <ProductOptionSelect id={`set-gemstone-${line.product.idx}`} label="보석" options={line.product.gemstones} value={line.gemstone} onChange={(value) => setGemstones((old) => ({ ...old, [line.product.idx]: value }))} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="set-purchase__total">
            <span className="eyebrow">Set total</span>
            <span style={{ fontFamily: 'var(--serif)', fontSize: 22 }}>{fmtPrice(total)}</span>
          </div>
          <div className="set-purchase__actions">
            <button type="button" className="btn dark" disabled={busy || !canBuySet} onClick={buySetNow}>
              Buy the set <span className="arr">→</span>
            </button>
            <button type="button" className="btn ghost" disabled={busy || !canBuySet} onClick={addSetToBag}>
              {busy ? 'Adding…' : 'Add set to bag'}
            </button>
          </div>
          {selectedOut ? (
            <p className="eyebrow" style={{ marginTop: 12, color: 'var(--pewter)' }}>선택한 사이즈가 품절인 피스가 있습니다.</p>
          ) : null}
        </>
      )}
      {msg ? <p className="eyebrow" style={{ marginTop: 12, color: 'var(--pewter)' }}>{msg}</p> : null}
    </section>
  );
}
