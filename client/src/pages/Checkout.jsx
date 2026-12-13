import { selectionSummary } from '../lib/productOptions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Reveal, Footer, navigate, Link } from '../components';
import AuthField from '../components/AuthField';
import AuthConsent from '../components/AuthConsent';
import AddressSearch from '../components/AddressSearch';
import TermsViewer from '../components/TermsViewer';
import { CHECKOUT_TERMS } from '../content/checkoutTerms';
import { AuthLoading, useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetCart, apiCreateOrder, apiPaymentConfig, apiQuoteOrder, apiFailPayment, apiMyCoupons, apiPreviewCoupon } from '../api/commerceApi';
import { buyNowLines, readBuyNowItem } from '../lib/buyNow';
import { defaultAddressLabel, formatShippingAddress, hasDefaultAddress } from '../lib/format';
import { startTossPayment } from '../lib/toss';
import { hasEngraving } from '../lib/engraving';

function formFromUser(user) {
  return {
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    shippingName: user?.name || '',
    shippingPhone: user?.phone || '',
    shippingMemo: '',
    note: '',
    zip: user?.defaultZip || '',
    address: user?.defaultAddress || '',
    detail: user?.defaultAddressDetail || '',
    sameAsBuyer: true,
    saveAsDefault: !hasDefaultAddress(user),
    agreePurchase: false,
    agreePrivacy: false,
    agreeToss: false,
    agreeEngraving: false,
  };
}

export default function Checkout() {
  const { user, ready, refreshUser } = useAuth();
  const [buyNow] = useState(readBuyNowItem);
  const [quotedItems, setQuotedItems] = useState(null);
  const [priceOverride, setPriceOverride] = useState(null);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(!buyNow);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [openTermId, setOpenTermId] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [heldCoupons, setHeldCoupons] = useState([]);
  const [form, setForm] = useState(() => formFromUser(null));
  const hydrated = useRef(false);

  const buyNowItems = quotedItems || buyNowLines(buyNow);
  const quoteReady = !buyNow || quotedItems !== null;
  const items = buyNowItems.length ? buyNowItems : (cart?.items || []);
  const engraved = items.some((it) => hasEngraving(it.engraving));
  const agreedAll = form.agreePurchase && form.agreePrivacy && form.agreeToss && (!engraved || form.agreeEngraving);
  const openTerm = openTermId ? CHECKOUT_TERMS[openTermId] : null;

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiGetCart();
      setCart(data);
    } catch (err) {
      setError(err.message || '장바구니를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!buyNow) loadCart();
    if (hydrated.current) return;
    hydrated.current = true;
    setForm(formFromUser(user));
  }, [ready, user, buyNow, loadCart]);

  useEffect(() => {
    if (!ready || !user) return undefined;
    let cancelled = false;
    apiMyCoupons().then((list) => {
      if (!cancelled) setHeldCoupons((list || []).filter((coupon) => coupon.available));
    }).catch(() => { if (!cancelled) setHeldCoupons([]); });
    const saved = sessionStorage.getItem('marcob.coupon');
    if (saved) setCouponInput(saved);
    return () => { cancelled = true; };
  }, [ready, user]);

  useEffect(() => {
    if (!ready || !buyNow) return undefined;
    let cancelled = false;
    setLoading(true);
    apiQuoteOrder(buyNowLines(buyNow)).then((quoted) => {
      if (!cancelled) setQuotedItems(quoted);
    }).catch((err) => {
      if (!cancelled) setError(err.message || '옵션 가격을 확인하지 못했습니다. 상품에서 옵션을 다시 선택해 주세요.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [ready, buyNow]);

  const set = (key, val) => {
    setForm((f) => {
      const next = { ...f, [key]: val };
      if (f.sameAsBuyer && (key === 'customerName' || key === 'customerPhone')) {
        if (key === 'customerName') next.shippingName = val;
        if (key === 'customerPhone') next.shippingPhone = val;
      }
      return next;
    });
  };

  const applyDefaultAddress = () => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      zip: user.defaultZip || '',
      address: user.defaultAddress || '',
      detail: user.defaultAddressDetail || '',
      saveAsDefault: false,
    }));
  };

  const onAddressChange = useCallback((next) => {
    setForm((f) => ({ ...f, ...next }));
  }, []);

  const toggleAllAgree = (checked) => {
    setForm((f) => ({
      ...f,
      agreePurchase: checked,
      agreePrivacy: checked,
      agreeToss: checked,
      agreeEngraving: checked,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!quoteReady || loading || items.some((it) => it.available === false)) {
      setError('구매 가능한 옵션과 현재 가격을 확인해 주세요.');
      return;
    }
    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setError('주문자 이름과 연락처를 입력하세요.');
      return;
    }
    if (!form.customerEmail.trim() || !form.customerEmail.includes('@')) {
      setError('주문 확인용 이메일을 입력하세요.');
      return;
    }
    if (!form.shippingName.trim() || !form.shippingPhone.trim()) {
      setError('받는 분 이름과 연락처를 입력하세요.');
      return;
    }
    if (!form.zip.trim() || !form.address.trim()) {
      setError('배송지를 주소 검색으로 입력하세요.');
      return;
    }
    if (!agreedAll) {
      setError(engraved && !form.agreeEngraving
        ? '각인 상품의 교환·반품 제한에 동의해 주세요.'
        : '결제 약관에 모두 동의해 주세요.');
      return;
    }
    setSubmitting(true);
    let createdRef = '';
    const releaseUnpaid = async (message) => {
      if (!createdRef) return;
      try {
        await apiFailPayment({
          orderId: createdRef,
          code: 'PAY_REQUEST_FAILED',
          message: message || '결제 요청이 완료되지 않았습니다.',
        });
      } catch {
        /* 이미 취소됐거나 서버가 재고를 되돌린 경우 */
      }
    };
    try {
      const shippingAddress = formatShippingAddress({
        zip: form.zip,
        address: form.address,
        detail: form.detail,
      });
      const body = {
        shippingName: form.shippingName,
        shippingPhone: form.shippingPhone,
        shippingAddress,
        shippingZip: form.zip,
        shippingAddressLine: form.address,
        shippingAddressDetail: form.detail || null,
        shippingMemo: form.shippingMemo || null,
        customerName: form.customerName,
        customerEmail: form.customerEmail.trim(),
        customerPhone: form.customerPhone,
        note: form.note || null,
        saveAsDefaultAddress: !!user && form.saveAsDefault,
        couponCode: appliedCoupon?.code || null,
      };
      if (buyNow) {
        body.items = buyNowLines(buyNow).map((it) => ({
          productIdx: it.productIdx,
          size: it.size,
          material: it.material || undefined,
          gemstone: it.gemstone || undefined,
          quantity: it.quantity || 1,
          engraving: it.engraving || undefined,
        }));
      } else {
        body.fromCart = true;
      }
      const order = await apiCreateOrder(body);
      createdRef = order.ref || '';
      if (user && (form.saveAsDefault || !user.phone)) {
        try { await refreshUser(); } catch { /* checkout can continue */ }
      }
      if (order.totalAmount !== total) {
        setPriceOverride(order.totalAmount);
        if (buyNow) setQuotedItems(order.items.map((it) => ({ ...it, size: it.sizeLabel, material: it.materialLabel, gemstone: it.gemstoneLabel, price: it.unitPrice })));
        else setCart({ items: order.items, totalAmount: order.totalAmount });
        setError('상품 가격이 변경되었습니다. 변경된 주문 금액을 확인한 뒤 결제를 다시 진행해 주세요.');
        await releaseUnpaid('주문 금액이 변경되어 결제를 취소했습니다.');
        createdRef = '';
        return;
      }
      const config = await apiPaymentConfig();
      await startTossPayment({
        clientKey: config.clientKey,
        customerKey: config.customerKey,
        order,
        customer: {
          name: form.customerName,
          email: form.customerEmail.trim(),
          phone: form.customerPhone,
        },
      });
    } catch (err) {
      await releaseUnpaid(err.message);
      setError(err.message || '결제 요청에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const merchandise = priceOverride ?? (buyNowItems.length
    ? buyNowItems.reduce((sum, it) => sum + (it.price || 0) * (it.quantity || 1), 0)
    : (cart?.totalAmount || 0));
  const total = appliedCoupon ? appliedCoupon.payableAmount : merchandise;

  useEffect(() => {
    setAppliedCoupon((current) => (current && current.quotedAmount !== merchandise ? null : current));
    setCouponMessage((current) => (current && appliedCoupon && appliedCoupon.quotedAmount !== merchandise ? '' : current));
  }, [merchandise, appliedCoupon]);

  if (!ready) return <AuthLoading />;

  const applyCoupon = async (code) => {
    const next = (code ?? couponInput).trim();
    setCouponMessage('');
    if (!next) {
      setAppliedCoupon(null);
      sessionStorage.removeItem('marcob.coupon');
      return;
    }
    if (!user) {
      setCouponMessage('쿠폰은 로그인한 뒤 사용할 수 있습니다.');
      return;
    }
    try {
      const preview = await apiPreviewCoupon({ code: next, amount: merchandise });
      setAppliedCoupon({ ...preview, quotedAmount: merchandise });
      setCouponInput(preview.code);
      sessionStorage.setItem('marcob.coupon', preview.code);
      setCouponMessage(`${preview.name} 적용 · ${fmtPrice(preview.discountAmount)} 할인`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMessage(err.message || '쿠폰을 적용하지 못했습니다.');
    }
  };
  const empty = !buyNowItems.length && !loading && items.length === 0;
  const savedAddress = defaultAddressLabel(user);

  return (
    <main className="page-enter checkout-page">
      <section className="checkout-layout">
        <div className="checkout-main">
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 20 }}>Checkout</div>
            <h1 className="display checkout-title">
              Order &amp; <span className="display-italic">shipping.</span>
            </h1>
          </Reveal>

          {empty ? (
            <div className="auth-account" style={{ marginTop: 40 }}>
              <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>장바구니가 비어 있습니다.</p>
              <button type="button" className="btn ghost" style={{ marginTop: 20 }} onClick={() => navigate('/shop')}>
                Shop the collection <span className="arr">→</span>
              </button>
            </div>
          ) : (
            <form className="checkout-form" onSubmit={submit} noValidate>
              {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}

              <section className="checkout-section">
                <div className="eyebrow checkout-section__label">주문자</div>
                <AuthField
                  label="Name"
                  id="checkout-customer-name"
                  value={form.customerName}
                  onChange={(e) => set('customerName', e.target.value)}
                  autoComplete="name"
                />
                <AuthField
                  label="Email"
                  id="checkout-customer-email"
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => set('customerEmail', e.target.value)}
                  autoComplete="email"
                  readOnly={!!user}
                />
                <AuthField
                  label="Phone"
                  id="checkout-customer-phone"
                  value={form.customerPhone}
                  onChange={(e) => set('customerPhone', e.target.value)}
                  autoComplete="tel"
                  placeholder="010-0000-0000"
                />
              </section>

              <section className="checkout-section">
                <div className="eyebrow checkout-section__label">배송지</div>
                {user && savedAddress ? (
                  <div className="checkout-default">
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 6 }}>기본 배송지</div>
                      <p className="checkout-default__text">{savedAddress}</p>
                    </div>
                    <button type="button" className="admin-btn" onClick={applyDefaultAddress}>
                      이 주소로 받기
                    </button>
                  </div>
                ) : (
                  <p className="checkout-hint">
                    {user ? '저장된 기본 배송지가 없습니다. 아래에서 주소를 검색해 주세요.' : '아래에서 주소를 검색해 주세요.'}
                  </p>
                )}

                <label className="auth-consent checkout-same">
                  <input
                    type="checkbox"
                    className="auth-consent__check"
                    checked={form.sameAsBuyer}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForm((f) => ({
                        ...f,
                        sameAsBuyer: checked,
                        shippingName: checked ? f.customerName : f.shippingName,
                        shippingPhone: checked ? f.customerPhone : f.shippingPhone,
                      }));
                    }}
                  />
                  <span className="checkout-same__text">주문자와 동일</span>
                </label>

                <AuthField
                  label="받는 분"
                  id="checkout-ship-name"
                  value={form.shippingName}
                  onChange={(e) => set('shippingName', e.target.value)}
                  autoComplete="shipping name"
                />
                <AuthField
                  label="받는 분 연락처"
                  id="checkout-ship-phone"
                  value={form.shippingPhone}
                  onChange={(e) => set('shippingPhone', e.target.value)}
                  autoComplete="shipping tel"
                  placeholder="010-0000-0000"
                />

                <div className="auth-field">
                  <span className="eyebrow auth-field__label">상품 받을 주소</span>
                  <AddressSearch
                    zip={form.zip}
                    address={form.address}
                    detail={form.detail}
                    onChange={onAddressChange}
                  />
                </div>

                {user ? (
                  <label className="auth-consent checkout-same">
                    <input
                      type="checkbox"
                      className="auth-consent__check"
                      checked={form.saveAsDefault}
                      onChange={(e) => set('saveAsDefault', e.target.checked)}
                    />
                    <span className="checkout-same__text">이 주소를 기본 배송지로 등록</span>
                  </label>
                ) : null}

                <AuthField
                  label="배송 메모 (선택)"
                  id="checkout-memo"
                  value={form.shippingMemo}
                  onChange={(e) => set('shippingMemo', e.target.value)}
                  placeholder="문 앞에 놓아주세요"
                  required={false}
                />
                <AuthField
                  label="각인 / 요청사항 (선택)"
                  id="checkout-note"
                  value={form.note}
                  onChange={(e) => set('note', e.target.value)}
                  required={false}
                />
              </section>

              <section className="checkout-section">
                <div className="eyebrow checkout-section__label">쿠폰</div>
                {user ? (
                  <>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                      <div style={{ flex: 1 }}>
                        <AuthField
                          label="Code"
                          id="checkout-coupon"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="쿠폰 코드"
                          required={false}
                          autoComplete="off"
                        />
                      </div>
                      <button type="button" className="btn ghost" style={{ marginBottom: 18 }} onClick={() => applyCoupon()}>
                        적용
                      </button>
                    </div>
                    {heldCoupons.length ? (
                      <div className="account-filter-row" style={{ marginTop: -8 }}>
                        {heldCoupons.map((coupon) => (
                          <button key={coupon.id} type="button" className="account-chip" onClick={() => applyCoupon(coupon.code)}>
                            {coupon.code}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {couponMessage ? <p className="auth-field__hint">{couponMessage}</p> : null}
                  </>
                ) : (
                  <p className="account-muted">쿠폰은 로그인한 뒤 사용할 수 있습니다.</p>
                )}
              </section>

              <section className="checkout-section">
                <div className="eyebrow checkout-section__label">약관 동의</div>
                <label className="checkout-agree-all">
                  <input
                    type="checkbox"
                    className="auth-consent__check"
                    checked={agreedAll}
                    onChange={(e) => toggleAllAgree(e.target.checked)}
                  />
                  <span>주문 내용 확인 및 약관 전체 동의</span>
                </label>
                <div className="auth-form__consents">
                  <AuthConsent
                    id="checkout-purchase"
                    checked={form.agreePurchase}
                    onChange={(v) => set('agreePurchase', v)}
                    linkLabel="구매 조건 및 결제 진행"
                    label="에 동의합니다 (필수)"
                    onViewLink={() => setOpenTermId('purchase')}
                  />
                  <AuthConsent
                    id="checkout-privacy"
                    checked={form.agreePrivacy}
                    onChange={(v) => set('agreePrivacy', v)}
                    linkLabel="개인정보 수집·이용"
                    label="에 동의합니다 (필수)"
                    onViewLink={() => setOpenTermId('privacy')}
                  />
                  <AuthConsent
                    id="checkout-toss"
                    checked={form.agreeToss}
                    onChange={(v) => set('agreeToss', v)}
                    linkLabel="개인정보 제3자 제공 (토스페이먼츠)"
                    label="에 동의합니다 (필수)"
                    onViewLink={() => setOpenTermId('toss')}
                  />
                  {engraved ? (
                    <AuthConsent
                      id="checkout-engraving"
                      checked={form.agreeEngraving}
                      onChange={(v) => set('agreeEngraving', v)}
                      linkLabel="각인 상품 교환·반품 제한"
                      label="에 동의합니다 (필수)"
                      onViewLink={() => setOpenTermId('shipping')}
                    />
                  ) : null}
                </div>
                <p className="checkout-policy-note">
                  국내 전 지역 무료 배송 · 제작 전 전액 취소.{' '}
                  <Link to="/shipping-returns">배송·교환 안내</Link>
                </p>
              </section>

              <button
                type="submit"
                className="btn dark auth-form__submit"
                disabled={submitting || loading || !quoteReady || items.some((it) => it.available === false) || !agreedAll}
              >
                {submitting ? 'Opening payment…' : `Pay ${fmtPrice(total)}`} <span className="arr">→</span>
              </button>
            </form>
          )}
        </div>

        <aside className="checkout-summary">
          <Reveal delay={80}>
            <div className="eyebrow" style={{ marginBottom: 16 }}>Order summary</div>
            {loading && !items.length ? (
              <p className="eyebrow">Loading…</p>
            ) : (
              <>
                <ul className="checkout-summary__list">
                  {items.map((it, i) => (
                    <li key={it.id || i} className="checkout-summary__item">
                      {it.imageUrl ? (
                        <img src={it.imageUrl} alt="" className="checkout-summary__thumb" />
                      ) : (
                        <div className="checkout-summary__thumb checkout-summary__thumb--empty" />
                      )}
                      <div className="checkout-summary__meta">
                        <strong>{it.productName}</strong>
                        <span>
                          {selectionSummary(it) || 'One'} × {it.quantity || 1}
                          {it.engraving ? ` · “${it.engraving}”` : ''}
                        </span>
                      </div>
                      <div className="checkout-summary__price">
                        {fmtPrice(it.lineTotal ?? ((it.price || 0) * (it.quantity || 1)))}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="checkout-summary__row">
                  <span>상품 금액</span>
                  <span>{fmtPrice(merchandise)}</span>
                </div>
                {appliedCoupon ? (
                  <div className="checkout-summary__row">
                    <span>쿠폰 {appliedCoupon.code}</span>
                    <span>-{fmtPrice(appliedCoupon.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="checkout-summary__row">
                  <span>배송비</span>
                  <span>무료 · 대한민국</span>
                </div>
                <div className="checkout-summary__total">
                  <span className="eyebrow">Total</span>
                  <span>{fmtPrice(total)}</span>
                </div>
              </>
            )}
          </Reveal>
        </aside>
      </section>

      <TermsViewer
        open={!!openTerm}
        term={openTerm}
        onClose={() => setOpenTermId(null)}
      />
      <Footer />
    </main>
  );
}
