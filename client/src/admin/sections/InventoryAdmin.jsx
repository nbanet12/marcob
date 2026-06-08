import { getAdminState, updateAdminState } from '../store';
import { FeLink } from '../components';

export default function InventoryAdmin() {
  const state = getAdminState();

  const setStock = (productId, size, qty) => {
    updateAdminState((s) => {
      const inv = { ...s.inventory };
      const item = { ...inv[productId], bySize: { ...inv[productId].bySize } };
      item.bySize[size] = Math.max(0, qty);
      item.total = Object.values(item.bySize).reduce((a, b) => a + b, 0);
      inv[productId] = item;
      return { ...s, inventory: inv };
    });
  };

  const toggleVisible = (productId) => {
    updateAdminState((s) => {
      const inv = { ...s.inventory };
      const item = { ...inv[productId] };
      item.visible = !item.visible;
      inv[productId] = item;
      return { ...s, inventory: inv };
    });
  };

  return (
    <>
      <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 20 }}>
        재고 0이면 FE PDP에서 해당 사이즈 비활성화 (BE 연동 시). 숨김 처리 시 <FeLink route="/shop" label="샵" /> 목록에서 제외됩니다.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>상품</th>
              <th>사이즈별 재고</th>
              <th>합계</th>
              <th>노출</th>
              <th>FE</th>
            </tr>
          </thead>
          <tbody>
            {state.products.map((p) => {
              const inv = state.inventory[p.id] || { bySize: {}, total: 0, visible: true };
              return (
                <tr key={p.id}>
                  <td>
                    <div>{p.name}</div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--pewter)' }}>{p.ref}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {Object.entries(inv.bySize || {}).map(([size, qty]) => (
                        <label key={size} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                          <span style={{ fontFamily: 'var(--mono)', minWidth: 48 }}>{size}</span>
                          <input
                            type="number"
                            min={0}
                            style={{ width: 56, padding: 4 }}
                            value={qty}
                            onChange={(e) => setStock(p.id, size, Number(e.target.value))}
                          />
                        </label>
                      ))}
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--mono)' }}>{inv.total}</td>
                  <td>
                    <button type="button" className="admin-btn" onClick={() => toggleVisible(p.id)}>
                      {inv.visible !== false ? '노출' : '숨김'}
                    </button>
                  </td>
                  <td><FeLink route={p.idx != null ? `/shop/${p.idx}` : '/shop'} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
