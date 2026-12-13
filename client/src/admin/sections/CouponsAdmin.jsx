import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import { AdminLoading, AdminPill, AdminSearch, CompactField } from '../components';
import {
  apiAdminCoupons,
  apiAdminCreateCoupon,
  apiAdminPatchCoupon,
  apiAdminDeleteCoupon,
  apiAdminCouponMembers,
  apiAdminGrantCoupon,
  apiAdminCouponMember,
  apiAdminRevokeCoupon,
} from '../../api/commerceApi';
import { ADMIN_BASE } from '../features';
import { useAdminChrome } from '../chrome';
import { fmtPrice } from '../../data';

const EMPTY = {
  code: '',
  name: '',
  discountType: 'AMOUNT',
  discountValue: '',
  minOrderAmount: '',
  expiresAt: '',
  maxUses: '',
};

const JOINED = [
  [0, '기간 제한 없음'],
  [1, '최근 1개월에 가입'],
  [2, '최근 2개월에 가입'],
  [3, '최근 3개월에 가입'],
  [6, '최근 6개월에 가입'],
];

function SelectAllBox({ checked, indeterminate, disabled, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label="이 목록에서 부여할 수 있는 회원 모두 선택"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
    />
  );
}

function discountLabel(coupon) {
  if (coupon.discountType === 'PERCENT') return `${coupon.discountValue}%`;
  return fmtPrice(coupon.discountValue);
}

function formatDay(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('ko-KR');
  } catch {
    return iso;
  }
}

export default function CouponsAdmin() {
  const { addLog, showToast } = useAdminChrome();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [grantCouponId, setGrantCouponId] = useState('');
  const [months, setMonths] = useState(0);
  const [sort, setSort] = useState('newest');
  const [role, setRole] = useState('USER');
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [memberId, setMemberId] = useState(null);
  const [memberDetail, setMemberDetail] = useState(null);
  const [memberLoading, setMemberLoading] = useState(false);
  const [drawerTab, setDrawerTab] = useState('held');

  const load = useCallback(async () => {
    setError('');
    try {
      const list = await apiAdminCoupons();
      setCoupons(list);
      setGrantCouponId((current) => current || list[0]?.id || '');
    } catch (err) {
      setError(err.message || '쿠폰을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMembers = useCallback(async () => {
    if (!grantCouponId) {
      setMembers([]);
      return;
    }
    setMembersLoading(true);
    try {
      const list = await apiAdminCouponMembers({
        q: query.trim(),
        months: months || undefined,
        role,
        sort,
        couponId: grantCouponId,
      });
      setMembers(list || []);
      setSelected((current) => current.filter((id) => (list || []).some((member) => member.id === id && !member.granted)));
    } catch (err) {
      setError(err.message || '회원을 불러오지 못했습니다.');
    } finally {
      setMembersLoading(false);
    }
  }, [grantCouponId, query, months, role, sort]);

  const openMember = useCallback(async (userId) => {
    setMemberId(userId);
    setDrawerTab('held');
    setMemberLoading(true);
    setMemberDetail(null);
    try {
      setMemberDetail(await apiAdminCouponMember(userId));
    } catch (err) {
      setError(err.message || '회원 쿠폰을 불러오지 못했습니다.');
      setMemberId(null);
    } finally {
      setMemberLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadMembers(); }, [loadMembers]);

  const grantable = useMemo(() => members.filter((member) => !member.granted), [members]);
  const selectedGrantable = selected.filter((id) => grantable.some((member) => member.id === id));
  const periodLabel = JOINED.find(([value]) => value === months)?.[1] || '기간 제한 없음';
  const sortLabel = sort === 'oldest' ? '오래된 가입부터' : '최근 가입부터';
  const roleLabel = role === 'USER' ? '일반 회원만' : '회원과 관리자';
  const allChecked = grantable.length > 0 && selectedGrantable.length === grantable.length;

  const create = async () => {
    const discountValue = Number(draft.discountValue);
    if (!draft.code.trim() || !draft.name.trim() || !Number.isFinite(discountValue) || discountValue <= 0) {
      setError('코드, 이름, 할인 값을 입력해 주세요.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const created = await apiAdminCreateCoupon({
        code: draft.code.trim(),
        name: draft.name.trim(),
        discountType: draft.discountType,
        discountValue,
        minOrderAmount: draft.minOrderAmount === '' ? 0 : Number(draft.minOrderAmount),
        expiresAt: draft.expiresAt || null,
        maxUses: draft.maxUses === '' ? null : Number(draft.maxUses),
        active: true,
      });
      addLog(`${created.code} 쿠폰 발행`);
      showToast('쿠폰을 발행했습니다');
      setDraft(EMPTY);
      await load();
      setGrantCouponId(created.id);
    } catch (err) {
      setError(err.message || '쿠폰 발행에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (coupon) => {
    setError('');
    try {
      await apiAdminPatchCoupon(coupon.id, { active: !coupon.active });
      showToast(coupon.active ? '쿠폰을 중지했습니다' : '쿠폰을 다시 켰습니다');
      await load();
    } catch (err) {
      setError(err.message || '상태를 바꾸지 못했습니다.');
    }
  };

  const remove = async (coupon) => {
    if (!window.confirm(`${coupon.code} 쿠폰을 삭제할까요? 이미 쓰인 쿠폰은 삭제 대신 중지됩니다.`)) return;
    setError('');
    try {
      const result = await apiAdminDeleteCoupon(coupon.id);
      showToast(result.deleted ? '쿠폰을 삭제했습니다' : '사용 이력이 있어 중지했습니다');
      addLog(`${coupon.code} 쿠폰 ${result.deleted ? '삭제' : '중지'}`);
      if (grantCouponId === coupon.id) setGrantCouponId('');
      await load();
    } catch (err) {
      setError(err.message || '삭제에 실패했습니다.');
    }
  };

  const revokeHeld = async (coupon) => {
    if (!memberDetail) return;
    if (!window.confirm(`${memberDetail.name}의 ${coupon.code} 보유를 지울까요? 아직 쓰지 않은 쿠폰만 지워지고, 사용 내역은 남습니다.`)) return;
    setSaving(true);
    setError('');
    try {
      await apiAdminRevokeCoupon(coupon.id, memberDetail.id);
      addLog(`${memberDetail.email} ${coupon.code} 보유 삭제`);
      showToast('보유 쿠폰을 지웠습니다');
      await openMember(memberDetail.id);
      await load();
      await loadMembers();
    } catch (err) {
      setError(err.message || '쿠폰을 지우지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const grant = async () => {
    if (!grantCouponId || selectedGrantable.length === 0) return;
    setSaving(true);
    setError('');
    try {
      const result = await apiAdminGrantCoupon(grantCouponId, selectedGrantable);
      const coupon = coupons.find((item) => item.id === grantCouponId);
      addLog(`${coupon?.code || '쿠폰'} ${result.granted}명에게 부여`);
      showToast(result.granted ? `${result.granted}명에게 부여했습니다` : '새로 부여할 회원이 없습니다');
      setSelected([]);
      await load();
      await loadMembers();
    } catch (err) {
      setError(err.message || '쿠폰 부여에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading label="쿠폰 불러오는 중…" />;

  return (
    <>
      {error ? <p className="admin-status-bar__warn" style={{ marginBottom: 16 }}>{error}</p> : null}
      <div className="admin-panel" style={{ marginBottom: 16 }}>
        <div className="admin-panel__head"><span className="admin-panel__title">쿠폰 발행</span></div>
        <div className="admin-field-grid" style={{ padding: '8px 16px 16px' }}>
          <CompactField label="코드">
            <input value={draft.code} onChange={(e) => setDraft((d) => ({ ...d, code: e.target.value.toUpperCase() }))} placeholder="WELCOME10" />
          </CompactField>
          <CompactField label="이름">
            <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} placeholder="신규 회원 1만원" />
          </CompactField>
          <CompactField label="할인">
            <select value={draft.discountType} onChange={(e) => setDraft((d) => ({ ...d, discountType: e.target.value }))}>
              <option value="AMOUNT">정액 (원)</option>
              <option value="PERCENT">정률 (%)</option>
            </select>
          </CompactField>
          <CompactField label="값">
            <input type="number" min="1" value={draft.discountValue} onChange={(e) => setDraft((d) => ({ ...d, discountValue: e.target.value }))} />
          </CompactField>
          <CompactField label="최소 주문금액">
            <input type="number" min="0" value={draft.minOrderAmount} onChange={(e) => setDraft((d) => ({ ...d, minOrderAmount: e.target.value }))} />
          </CompactField>
          <CompactField label="만료일">
            <input type="date" value={draft.expiresAt} onChange={(e) => setDraft((d) => ({ ...d, expiresAt: e.target.value }))} />
          </CompactField>
          <CompactField label="최대 횟수">
            <input type="number" min="1" value={draft.maxUses} onChange={(e) => setDraft((d) => ({ ...d, maxUses: e.target.value }))} placeholder="비우면 제한 없음" />
          </CompactField>
          <div style={{ gridColumn: '1 / -1' }}>
            <p className="admin-compact-field__hint">먼저 쿠폰을 만들고, 아래에서 회원을 찾아 부여합니다. 한 명이라도 부여하면 그 회원만 사용할 수 있습니다. 부여 전에는 로그인한 회원이 결제에서 코드를 입력할 수 있습니다.</p>
            <button type="button" className="admin-btn admin-btn--primary" disabled={saving} onClick={create}>
              {saving ? '발행 중…' : '발행'}
            </button>
          </div>
        </div>
      </div>

      <div className="admin-panel" style={{ marginBottom: 16 }}>
        <div className="admin-panel__head">
          <span className="admin-panel__title">회원에게 부여</span>
        </div>
        <div style={{ padding: '0 16px 16px' }}>
          {coupons.length === 0 ? (
            <p className="admin-compact-field__hint">발행된 쿠폰이 없습니다.</p>
          ) : (
            <>
              <div className="admin-field-grid">
                <CompactField label="쿠폰">
                  <select value={grantCouponId} onChange={(e) => { setGrantCouponId(e.target.value); setSelected([]); }}>
                    {coupons.map((coupon) => (
                      <option key={coupon.id} value={coupon.id}>{coupon.code} · {coupon.name}</option>
                    ))}
                  </select>
                </CompactField>
              </div>
              <div className="coupon-filters">
                <fieldset className="coupon-filter">
                  <legend>가입 기간 <span className="coupon-filter__hint">하나만</span></legend>
                  <div className="coupon-filter__options" role="radiogroup" aria-label="가입 기간">
                    {JOINED.map(([value, label]) => (
                      <label key={value} className="coupon-choice">
                        <input type="radio" name="coupon-joined" checked={months === value} onChange={() => setMonths(value)} />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="coupon-filter">
                  <legend>정렬 <span className="coupon-filter__hint">하나만</span></legend>
                  <div className="coupon-filter__options" role="radiogroup" aria-label="정렬">
                    <label className="coupon-choice">
                      <input type="radio" name="coupon-sort" checked={sort === 'newest'} onChange={() => setSort('newest')} />
                      <span>최근 가입부터</span>
                    </label>
                    <label className="coupon-choice">
                      <input type="radio" name="coupon-sort" checked={sort === 'oldest'} onChange={() => setSort('oldest')} />
                      <span>오래된 가입부터</span>
                    </label>
                  </div>
                </fieldset>
                <fieldset className="coupon-filter">
                  <legend>계정 <span className="coupon-filter__hint">하나만</span></legend>
                  <div className="coupon-filter__options" role="radiogroup" aria-label="계정">
                    <label className="coupon-choice">
                      <input type="radio" name="coupon-role" checked={role === 'USER'} onChange={() => setRole('USER')} />
                      <span>일반 회원만</span>
                    </label>
                    <label className="coupon-choice">
                      <input type="radio" name="coupon-role" checked={role === 'ALL'} onChange={() => setRole('ALL')} />
                      <span>관리자 포함</span>
                    </label>
                  </div>
                </fieldset>
              </div>
              <div style={{ marginTop: 12, maxWidth: 360 }}>
                <CompactField label="이름 또는 이메일">
                  <AdminSearch value={query} onChange={setQuery} placeholder="목록 안에서 더 찾기" />
                </CompactField>
              </div>
              <section className="coupon-pick">
                <div className="coupon-pick__head">
                  <div>
                    <p className="coupon-pick__title">부여할 회원 · 여러 명</p>
                    <p className="coupon-pick__lead">위 조건은 목록만 바꿉니다. 체크는 여러 명을 고르는 용도이고, 이름을 누르면 보유 쿠폰과 사용 내역이 열립니다.</p>
                    <p className="coupon-pick__now">
                      {membersLoading ? '찾는 중…' : `${periodLabel}, ${roleLabel}, ${sortLabel}. ${members.length}명 중 ${selectedGrantable.length}명 선택.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary"
                    disabled={saving || selectedGrantable.length === 0}
                    onClick={grant}
                  >
                    선택한 {selectedGrantable.length}명에게 부여
                  </button>
                </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ minWidth: 640 }}>
                  <thead>
                    <tr>
                      <th style={{ width: 36 }}>
                        <SelectAllBox
                          checked={allChecked}
                          indeterminate={selectedGrantable.length > 0 && !allChecked}
                          disabled={grantable.length === 0}
                          onChange={() => setSelected(allChecked ? [] : grantable.map((member) => member.id))}
                        />
                      </th>
                      <th>이름</th>
                      <th>이메일</th>
                      <th>가입일</th>
                      <th>상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.length === 0 ? (
                      <tr><td colSpan={5} className="admin-empty">조건에 맞는 회원이 없습니다.</td></tr>
                    ) : members.map((member) => (
                      <tr key={member.id} onClick={() => openMember(member.id)} style={{ cursor: 'pointer' }}>
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`${member.name} 선택`}
                            checked={member.granted || selected.includes(member.id)}
                            disabled={member.granted}
                            onChange={(e) => {
                              setSelected((current) => (
                                e.target.checked
                                  ? [...current, member.id]
                                  : current.filter((id) => id !== member.id)
                              ));
                            }}
                          />
                        </td>
                        <td>{member.name}</td>
                        <td>{member.email}</td>
                        <td>{formatDay(member.createdAt)}</td>
                        <td>{member.granted ? <AdminPill kind="ok">이미 보유</AdminPill> : <AdminPill kind="quiet">부여 가능</AdminPill>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </section>
            </>
          )}
        </div>
      </div>

      <div className="admin-panel">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table" style={{ minWidth: 760 }}>
            <thead>
              <tr>
                <th>코드</th>
                <th>이름</th>
                <th>할인</th>
                <th>대상</th>
                <th>사용</th>
                <th>상태</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {coupons.length === 0 ? (
                <tr><td colSpan={7} className="admin-empty">발행된 쿠폰이 없습니다.</td></tr>
              ) : coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td style={{ fontWeight: 600 }}>{coupon.code}</td>
                  <td>{coupon.name}</td>
                  <td>{discountLabel(coupon)}</td>
                  <td>{coupon.holderCount ? `${coupon.holderCount}명` : '코드 입력'}</td>
                  <td>{coupon.usedCount}{coupon.maxUses ? ` / ${coupon.maxUses}` : ''}</td>
                  <td><AdminPill kind={coupon.active ? 'ok' : 'quiet'}>{coupon.active ? '사용 가능' : '중지'}</AdminPill></td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="admin-btn admin-btn--sm" onClick={() => setGrantCouponId(coupon.id)}>부여</button>
                    <button type="button" className="admin-btn admin-btn--sm" style={{ marginLeft: 6 }} onClick={() => toggle(coupon)}>{coupon.active ? '중지' : '재개'}</button>
                    <button type="button" className="admin-btn admin-btn--sm admin-btn--danger" style={{ marginLeft: 6 }} onClick={() => remove(coupon)}>삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {memberId ? (
        <div className="admin-overlay" onClick={() => setMemberId(null)}>
          <aside className="admin-drawer admin-drawer--wide" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer__head" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="admin-drawer__title">{memberDetail?.name || '회원'}</div>
                <div className="admin-drawer__sub">{memberDetail?.email || '쿠폰 내역을 불러오는 중'}</div>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => setMemberId(null)}>✕</button>
              <div className="admin-cust-tabs" style={{ width: '100%' }}>
                <button type="button" className={drawerTab === 'held' ? 'is-active' : ''} onClick={() => setDrawerTab('held')}>
                  보유 {memberDetail?.held?.length || 0}
                </button>
                <button type="button" className={drawerTab === 'uses' ? 'is-active' : ''} onClick={() => setDrawerTab('uses')}>
                  사용 내역 {memberDetail?.uses?.length || 0}
                </button>
              </div>
            </div>
            <div className="admin-drawer__body">
              {memberLoading ? <p className="eyebrow">Loading…</p> : null}
              {!memberLoading && drawerTab === 'held' ? (
                (memberDetail?.held || []).length === 0 ? (
                  <div className="admin-empty">보유한 쿠폰이 없습니다.</div>
                ) : (memberDetail.held || []).map((coupon) => {
                  const used = (memberDetail.uses || []).some((use) => use.couponId === coupon.id && !use.released);
                  return (
                    <div key={coupon.id} className="admin-today-card" style={{ marginBottom: 8, cursor: 'default' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ flex: 1 }}>{coupon.name}</strong>
                        <AdminPill kind={used ? 'quiet' : 'ok'}>{used ? '사용함' : '보유'}</AdminPill>
                      </div>
                      <div className="admin-today-card__sub">{coupon.code} · {discountLabel(coupon)}</div>
                      <div style={{ marginTop: 8 }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          disabled={saving || used}
                          onClick={() => revokeHeld(coupon)}
                        >
                          {used ? '사용 내역이 있어 삭제 불가' : '보유 삭제'}
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : null}
              {!memberLoading && drawerTab === 'uses' ? (
                (memberDetail?.uses || []).length === 0 ? (
                  <div className="admin-empty">사용 내역이 없습니다.</div>
                ) : (memberDetail.uses || []).map((use) => (
                  <button
                    key={`${use.couponId}-${use.orderId}-${use.usedAt}`}
                    type="button"
                    className="admin-today-card"
                    style={{ marginBottom: 8, width: '100%' }}
                    onClick={() => use.orderId && navigate(`${ADMIN_BASE}/orders/${use.orderId}`)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ flex: 1 }}>{use.name || use.code}</strong>
                      <AdminPill kind={use.released ? 'quiet' : 'ink'}>{use.released ? '결제 취소로 반환' : '사용'}</AdminPill>
                    </div>
                    <div className="admin-today-card__sub">
                      {use.code} · -{fmtPrice(use.discountAmount)} · {use.orderRef || '주문'} · {formatDay(use.usedAt)}
                    </div>
                  </button>
                ))
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
