import { useState } from 'react';
import { getAdminState, updateAdminState } from '../store';
import { AdminField, FeLink } from '../components';

export default function NewsletterAdmin() {
  const state = getAdminState();
  const [email, setEmail] = useState('');

  const add = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    updateAdminState((s) => ({
      ...s,
      newsletter: [
        ...s.newsletter,
        { id: `nl-${Date.now()}`, email: email.trim(), subscribedAt: new Date().toISOString().slice(0, 10) },
      ],
    }));
    setEmail('');
  };

  const remove = (id) => {
    updateAdminState((s) => ({
      ...s,
      newsletter: s.newsletter.filter((n) => n.id !== id),
    }));
  };

  return (
    <>
      <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 20 }}>
        FE 푸터 뉴스레터 폼과 연동됩니다. <FeLink route="/" label="홈 푸터" />
      </p>
      <form className="admin-form" onSubmit={add} style={{ maxWidth: 400, marginBottom: 28 }}>
        <AdminField label="구독자 추가">
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
            <button type="submit" className="admin-btn admin-btn--primary">추가</button>
          </div>
        </AdminField>
      </form>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>이메일</th>
              <th>구독일</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.newsletter.length === 0 ? (
              <tr><td colSpan={3} className="admin-empty">구독자 없음</td></tr>
            ) : state.newsletter.map((n) => (
              <tr key={n.id}>
                <td>{n.email}</td>
                <td style={{ fontSize: 12, color: 'var(--pewter)' }}>{n.subscribedAt}</td>
                <td>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(n.id)}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
