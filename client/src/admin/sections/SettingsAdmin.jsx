import { useCallback, useEffect, useState } from 'react';
import { cacheApiSnapshot, resetAdminState } from '../store';
import { CompactField, ToggleRow } from '../components';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/Auth';
import { apiAdminPutContent } from '../../api/commerceApi';
import { useAdminChrome, useAdminHeader } from '../chrome';

export default function SettingsAdmin() {
  const { settings: liveSettings, refreshContent } = useCatalog();
  const { isAdmin } = useAuth();
  const { addLog, showToast } = useAdminChrome();
  const [settings, setSettings] = useState({ ...liveSettings });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSettings({ ...liveSettings });
  }, [liveSettings]);

  const set = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  const save = useCallback(async (e) => {
    e?.preventDefault?.();
    setError('');
    setSaving(true);
    try {
      if (!isAdmin) {
        setError('설정 저장은 ADMIN 로그인이 필요합니다.');
        return;
      }
      await apiAdminPutContent('settings', settings);
      cacheApiSnapshot({ settings });
      await refreshContent();
      addLog('사이트 설정 저장');
      showToast('설정을 저장했습니다');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [isAdmin, settings, refreshContent, addLog, showToast]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : '설정 저장',
    primaryAction: save,
  });

  const toggles = [
    { key: 'reservationEnabled', label: '예약 구매 (PDP)', hint: 'Place reservation 버튼을 노출합니다' },
    { key: 'bagEnabled', label: '장바구니', hint: 'Save to bag / 장바구니 기능을 켭니다' },
    { key: 'footerNewsletterEnabled', label: '푸터 뉴스레터', hint: '푸터 구독 폼을 표시합니다' },
  ];

  return (
    <form onSubmit={save}>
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
