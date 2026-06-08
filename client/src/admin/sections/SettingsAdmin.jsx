import { useState } from 'react';
import { getAdminState, updateAdminState, resetAdminState } from '../store';
import { AdminField } from '../components';

export default function SettingsAdmin() {
  const state = getAdminState();
  const [settings, setSettings] = useState({ ...state.settings });

  const set = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  const save = (e) => {
    e.preventDefault();
    updateAdminState((s) => ({ ...s, settings }));
    alert('설정이 저장되었습니다.');
  };

  return (
    <form className="admin-form" onSubmit={save} style={{ maxWidth: 560 }}>
      <AdminField label="사이트명">
        <input value={settings.siteName} onChange={(e) => set('siteName', e.target.value)} />
      </AdminField>
      <AdminField label="연락 이메일">
        <input type="email" value={settings.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} />
      </AdminField>

      <AdminField label="FE 기능 토글">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginBottom: 8 }}>
          <input type="checkbox" checked={settings.reservationEnabled} onChange={(e) => set('reservationEnabled', e.target.checked)} />
          Place reservation (PDP)
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginBottom: 8 }}>
          <input type="checkbox" checked={settings.bagEnabled} onChange={(e) => set('bagEnabled', e.target.checked)} />
          Save to bag / 장바구니
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
          <input type="checkbox" checked={settings.footerNewsletterEnabled} onChange={(e) => set('footerNewsletterEnabled', e.target.checked)} />
          푸터 뉴스레터 폼
        </label>
      </AdminField>

      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary">저장</button>
        <button
          type="button"
          className="admin-btn admin-btn--danger"
          onClick={() => {
            if (window.confirm('모든 관리자 데이터를 초기값으로 되돌릴까요?')) resetAdminState();
          }}
        >
          데이터 초기화
        </button>
      </div>
    </form>
  );
}
