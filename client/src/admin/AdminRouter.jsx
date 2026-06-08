import AdminLayout from './AdminLayout';
import Dashboard from './sections/Dashboard';
import ProductsAdmin from './sections/ProductsAdmin';
import CollectionsAdmin from './sections/CollectionsAdmin';
import HomeContentAdmin from './sections/HomeContentAdmin';
import StoryContentAdmin from './sections/StoryContentAdmin';
import OrdersAdmin from './sections/OrdersAdmin';
import InventoryAdmin from './sections/InventoryAdmin';
import CustomersAdmin from './sections/CustomersAdmin';
import NewsletterAdmin from './sections/NewsletterAdmin';
import SettingsAdmin from './sections/SettingsAdmin';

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
  const valid = ['home', 'story', 'inventory', 'customers', 'newsletter', 'settings'];
  if (valid.includes(section)) return { id: section, props: {} };
  return { id: 'dashboard', props: {} };
}

const SECTIONS = {
  dashboard: Dashboard,
  products: ProductsAdmin,
  collections: CollectionsAdmin,
  home: HomeContentAdmin,
  story: StoryContentAdmin,
  orders: OrdersAdmin,
  inventory: InventoryAdmin,
  customers: CustomersAdmin,
  newsletter: NewsletterAdmin,
  settings: SettingsAdmin,
};

export default function AdminRouter({ parts }) {
  const { id, props } = resolveSection(parts);
  const Page = SECTIONS[id] || Dashboard;

  return (
    <AdminLayout section={id}>
      <Page {...props} />
    </AdminLayout>
  );
}
