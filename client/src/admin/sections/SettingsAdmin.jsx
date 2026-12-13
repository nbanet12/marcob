import { useAdminDraft } from '../useAdminDraft';
import { useCallback, useState } from 'react';
import { cacheApiSnapshot, resetAdminState } from '../store';
import { CompactField, ToggleRow } from '../components';
import { useCatalog } from '../../context/CatalogContext';
import { SHOP_CATEGORIES, SHOP_CATEGORY_LABEL, categoryVisibilityMap, categoryVisible } from '../../lib/storefrontFlags';
import { useAuth } from '../../context/Auth';
import { apiAdminPutContent, apiAdminTestMail } from '../../api/commerceApi';
import { useAdminChrome, useAdminHeader } from '../chrome';

export default function SettingsAdmin() {
  const { settings: liveSettings, refreshContent } = useCatalog();
  const { isAdmin } = useAuth();
  const { addLog, showToast } = useAdminChrome();
  const [settings, setSettings, { remoteChanged, markSaved, acceptRemote }] = useAdminDraft({ ...liveSettings });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [mailBusy, setMailBusy] = useState('');
  const [mailNote, setMailNote] = useState('');

  const mailTests = [
    ['PAID', '결제 완료'],
    ['PLACED', '주문 접수'],
    ['ACCEPTED', '주문 확인'],
    ['IN_PRODUCTION', '제작 중'],
    ['SHIPPING', '출고'],
    ['DELIVERED', '배송 완료'],
    ['CANCELLED', '주문 취소'],
    ['REFUNDED', '환불'],
  ];

  const sendTestMail = async (kind, label) => {
    setMailBusy(kind);
    setMailNote('');
    try {
      const result = await apiAdminTestMail(kind);
      const text = result.sent
        ? `${result.label || label} 메일을 ${result.to}로 보냈습니다.`
        : (result.detail || '보내지 못했습니다.');
      setMailNote(text);
      showToast(result.sent ? '테스트 메일을 보냈습니다' : text);
      if (result.sent) addLog(`${label} 테스트 메일 발송`);
    } catch (err) {
      const text = err.message || '테스트 메일을 보내지 못했습니다.';
      setMailNote(text);
      showToast(text);
    } finally {
      setMailBusy('');
    }
  };


  const set = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  const save = useCallback(async (e) => {
    e?.preventDefault?.();
    if (remoteChanged) { setError('다른 관리자가 내용을 수정했습니다. 최신 내용을 불러온 뒤 다시 저장해 주세요.'); return; }
    setError('');
    setSaving(true);
    try {
      if (!isAdmin) {
        setError('설정 저장은 ADMIN 로그인이 필요합니다.');
        return;
      }
      const savedContent = await apiAdminPutContent('settings', settings);
      markSaved(savedContent);
      cacheApiSnapshot({ settings });
      await refreshContent();
      addLog('사이트 설정 저장');
      showToast('설정을 저장했습니다');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [isAdmin, settings, remoteChanged, markSaved, refreshContent, addLog, showToast]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : '설정 저장',
    primaryAction: save,
  });

  const toggles = [
    { key: 'reservationEnabled', label: '예약 구매 (PDP)', hint: 'Place reservation 버튼을 노출합니다' },
    { key: 'bagEnabled', label: '장바구니', hint: 'Save to bag / 장바구니 기능을 켭니다' },
    { key: 'customPageEnabled', label: '커스텀 제작 페이지', hint: '켜면 고객에게 메뉴·신청 페이지를 공개합니다. 끄면 URL 접근과 신규 요청이 차단됩니다.' },
  ];

  const menuToggles = [
    { key: 'navCollectionsEnabled', label: '메뉴 · Collections', hint: '상단 메뉴와 모바일 메뉴의 콜렉션을 표시합니다.' },
    { key: 'navAtelierEnabled', label: '메뉴 · Atelier', hint: '상단 메뉴와 모바일 메뉴의 아뜰리에를 표시합니다.' },
    { key: 'navRecommendEnabled', label: '메뉴 · Recommend', hint: '상단 메뉴와 모바일 메뉴의 추천을 표시합니다.' },
    { key: 'homeAtelierSectionEnabled', label: '메인 · Visit the atelier', hint: '메인 화면의 Visit the atelier 섹션을 표시합니다.' },
  ];

  const setCategory = (name, on) => {
    set('categoryVisibility', { ...categoryVisibilityMap(settings), [name]: on });
  };

  return (
    <form onSubmit={save}>
      {remoteChanged ? <div className="admin-draft-notice" role="status">다른 관리자의 변경사항이 있습니다. 입력값은 보존했습니다. <button type="button" className="admin-btn" onClick={acceptRemote}>최신 내용 불러오기</button></div> : null}
      {error ? <p className="admin-status-bar__warn" style={{ marginBottom: 16 }}>{error}</p> : null}
      <div className="admin-content-grid" style={{ maxWidth: 900 }}>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">기본 정보</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="사이트명" span>
              <input value={settings.siteName || ''} onChange={(e) => set('siteName', e.target.value)} />
            </CompactField>
            <CompactField label="연락 이메일" span>
              <input type="email" value={settings.contactEmail || ''} onChange={(e) => set('contactEmail', e.target.value)} />
            </CompactField>
            <CompactField label="A/S 전화" span>
              <input value={settings.asPhone || ''} onChange={(e) => set('asPhone', e.target.value)} placeholder="없으면 이메일만 표시" />
            </CompactField>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">사업자 · 통신판매 표시</span>
          </div>
          <p className="admin-muted" style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--pewter)' }}>
            값이 있는 항목만 푸터에 나갑니다. 실결제 라이브 키는 사업자·통신판매 번호를 채운 뒤에 넣습니다.
          </p>
          <div className="admin-field-grid">
            <CompactField label="상호">
              <input value={settings.legalName || ''} onChange={(e) => set('legalName', e.target.value)} />
            </CompactField>
            <CompactField label="대표자">
              <input value={settings.ceoName || ''} onChange={(e) => set('ceoName', e.target.value)} />
            </CompactField>
            <CompactField label="사업장 주소" span>
              <input value={settings.businessAddress || ''} onChange={(e) => set('businessAddress', e.target.value)} />
            </CompactField>
            <CompactField label="대표 전화">
              <input value={settings.businessPhone || ''} onChange={(e) => set('businessPhone', e.target.value)} />
            </CompactField>
            <CompactField label="사업자등록번호">
              <input value={settings.businessNumber || ''} onChange={(e) => set('businessNumber', e.target.value)} />
            </CompactField>
            <CompactField label="통신판매업 신고번호">
              <input value={settings.mailOrderNumber || ''} onChange={(e) => set('mailOrderNumber', e.target.value)} />
            </CompactField>
            <CompactField label="신고 기관">
              <input value={settings.mailOrderOffice || ''} onChange={(e) => set('mailOrderOffice', e.target.value)} placeholder="예: 서울특별시" />
            </CompactField>
            <CompactField label="호스팅 제공자" span>
              <input
                value={settings.hostingProvider || ''}
                onChange={(e) => set('hostingProvider', e.target.value)}
                placeholder="Vercel (웹), Amazon Web Services (API·DB)"
              />
            </CompactField>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">스토어프론트 기능</span>
          </div>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {toggles.map((t) => (
              <ToggleRow
                key={t.key}
                on={settings[t.key] !== false}
                onClick={() => set(t.key, settings[t.key] === false)}
                label={t.label}
                hint={t.hint}
              />
            ))}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">샵 카테고리</span>
          </div>
          <p className="admin-muted" style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--pewter)' }}>
            끈 카테고리는 샵 필터와 상품 목록에서 숨깁니다.
          </p>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SHOP_CATEGORIES.map((name) => (
              <ToggleRow
                key={name}
                on={categoryVisible(settings, name)}
                onClick={() => setCategory(name, !categoryVisible(settings, name))}
                label={SHOP_CATEGORY_LABEL[name]}
                hint={name}
              />
            ))}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">메뉴 · 메인 섹션</span>
          </div>
          <p className="admin-muted" style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--pewter)' }}>
            끄면 메뉴 또는 메인 화면에서만 숨깁니다. 주소로 직접 들어가는 페이지는 그대로입니다.
          </p>
          <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {menuToggles.map((t) => (
              <ToggleRow
                key={t.key}
                on={settings[t.key] === true}
                onClick={() => set(t.key, settings[t.key] !== true)}
                label={t.label}
                hint={t.hint}
              />
            ))}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">알림 메일</span>
          </div>
          <p className="admin-muted" style={{ margin: 0, padding: '12px 14px 4px', fontSize: 13, color: 'var(--pewter)' }}>
            버튼마다 해당 템플릿의 샘플 주문을 운영 메일로 보냅니다. 고객에게는 가지 않습니다.
          </p>
          <div className="admin-mail-tests">
            {mailTests.map(([kind, label]) => (
              <div className="admin-mail-test" key={kind}>
                <span>{label}</span>
                <button
                  type="button"
                  className="admin-btn admin-btn--sm"
                  disabled={Boolean(mailBusy)}
                  onClick={() => sendTestMail(kind, label)}
                >
                  {mailBusy === kind ? '보내는 중…' : '테스트'}
                </button>
              </div>
            ))}
          </div>
          {mailNote ? <p className="admin-mail-test__note" role="status">{mailNote}</p> : null}
        </section>
      </div>
      <div className="admin-actions" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="admin-btn admin-btn--danger"
          onClick={() => {
            if (window.confirm('이 브라우저의 로컬 관리자 캐시만 초기화합니다. 서버 CMS는 유지됩니다.')) resetAdminState();
          }}
        >
          로컬 캐시 초기화
        </button>
      </div>
    </form>
  );
}
