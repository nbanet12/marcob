import { getAdminState, updateAdminState } from '../store';
import { AdminBadge, FeLink } from '../components';

export default function CustomersAdmin() {
  const state = getAdminState();

  const toggleRole = (id) => {
    updateAdminState((s) => ({
      ...s,
      customers: s.customers.map((c) =>
        c.id === id ? { ...c, role: c.role === 'ADMIN' ? 'USER' : 'ADMIN' } : c,
      ),
    }));
  };

  return (
    <>
      <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 20 }}>
        실제 회원 데이터는 <code style={{ fontSize: 12 }}>GET /api/admin/users</code> 로 연동 예정. 현재는 데모 + 로그인한 관리자 계정과 병행합니다.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>이름</th>
              <th>이메일</th>
              <th>역할</th>
              <th>가입일</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.customers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>
                  {c.role === 'ADMIN'
                    ? <AdminBadge status="admin">ADMIN</AdminBadge>
                    : <span className="admin-badge">USER</span>}
                </td>
                <td style={{ fontSize: 12, color: 'var(--pewter)' }}>{c.createdAt}</td>
                <td>
                  <button type="button" className="admin-btn" onClick={() => toggleRole(c.id)}>
                    역할 전환
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: 20, fontSize: 13, color: 'var(--pewter)' }}>
        FE: <FeLink route="/account" label="Account 마이페이지" />
      </p>
    </>
  );
}
