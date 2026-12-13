import { AdminChromeProvider } from './chrome';
import { AuthLoading, useAuth, useRequireAuth } from '../context/Auth';
import './admin.css';
import AdminLayout from './AdminLayout';
import Dashboard from './sections/Dashboard';
import ProductsAdmin from './sections/ProductsAdmin';
import CollectionsAdmin from './sections/CollectionsAdmin';
import HomeContentAdmin from './sections/HomeContentAdmin';
import StoryContentAdmin from './sections/StoryContentAdmin';
import SilverContentAdmin from './sections/SilverContentAdmin';
import ContentAdmin from './sections/ContentAdmin';
import OrdersAdmin from './sections/OrdersAdmin';
import InventoryAdmin from './sections/InventoryAdmin';
import CustomersAdmin from './sections/CustomersAdmin';
import AppearanceAdmin from './sections/AppearanceAdmin';
import SettingsAdmin from './sections/SettingsAdmin';
import PlacementsAdmin from './sections/PlacementsAdmin';
import QueueAdmin from './sections/QueueAdmin';
import CouponsAdmin from './sections/CouponsAdmin';

const VALID_SECTIONS = [
  'dashboard',
  'home',
  'story',
  'silver',
  'content',
  'inventory',
  'customers',
  'appearance',
  'settings',
  'placements',
  'inquiries',
  'custom',
  'queue',
  'coupons',
];

function resolveSection(parts) {
  const [section, ...rest] = parts;
  if (!section || section === '') return { id: 'dashboard', props: {} };
  if (section === 'products') {
    if (rest[0]) return { id: 'products', props: { editId: rest[0] } };
    return { id: 'products', props: {} };
  }
  if (section === 'collections') {
    if (rest[0]) return { id: 'collections', props: { editId: rest[0] } };
    return { id: 'collections', props: {} };
  }
  if (section === 'orders') {
    if (rest[0]) return { id: 'orders', props: { viewId: rest[0] } };
    return { id: 'orders', props: {} };
  }
  if (section === 'inquiries') return { id: 'queue', props: { initialType: 'inquiry' } };
  if (section === 'custom') return { id: 'queue', props: { initialType: 'custom' } };
  if (VALID_SECTIONS.includes(section)) return { id: section, props: {} };
  return { id: 'dashboard', props: {} };
}

const SECTIONS = {
  dashboard: Dashboard,
  products: ProductsAdmin,
  collections: CollectionsAdmin,
  home: HomeContentAdmin,
  story: StoryContentAdmin,
  silver: SilverContentAdmin,
  content: ContentAdmin,
  orders: OrdersAdmin,
  inventory: InventoryAdmin,
  customers: CustomersAdmin,
  appearance: AppearanceAdmin,
  settings: SettingsAdmin,
  placements: PlacementsAdmin,
  queue: QueueAdmin,
  coupons: CouponsAdmin,
};

export default function AdminRouter({ parts }) {
  const { allowed } = useRequireAuth();
  const { isAdmin } = useAuth();
  const { id, props } = resolveSection(parts);
  const Page = SECTIONS[id] || Dashboard;

  if (!allowed) return <AuthLoading />;
  if (!isAdmin) return <main className="auth-page"><p role="alert">관리자 권한이 필요합니다.</p></main>;

  return (
    <AdminChromeProvider>
      <AdminLayout section={id}>
        <Page {...props} />
      </AdminLayout>
    </AdminChromeProvider>
  );
}
