import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetchProducts } from '../api/catalogApi';
import { PRODUCTS as STATIC_PRODUCTS } from '../data';
import {
  getAdminState,
  getCollectionById,
  subscribeAdminState,
} from '../admin/store';
import {
  findCollectionForProduct,
  getCollectionProductsResolved,
  productEditionDisplay,
} from '../lib/edition';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [state, setState] = useState(getAdminState);
  const [apiProducts, setApiProducts] = useState(null);
  const [apiError, setApiError] = useState(false);

  const refreshApiProducts = useCallback(async () => {
    try {
      const data = await apiFetchProducts();
      setApiProducts(data);
      setApiError(false);
    } catch {
      setApiError(true);
    }
  }, []);

  useEffect(() => {
    refreshApiProducts();
    const refreshLocal = () => setState(getAdminState());
    const unsub = subscribeAdminState(refreshLocal);
    const onCatalog = () => refreshApiProducts();
    window.addEventListener('marcob-admin-update', refreshLocal);
    window.addEventListener('marcob-catalog-refresh', onCatalog);
    return () => {
      unsub();
      window.removeEventListener('marcob-admin-update', refreshLocal);
      window.removeEventListener('marcob-catalog-refresh', onCatalog);
    };
  }, [refreshApiProducts]);

  const products = useMemo(() => {
    if (apiProducts?.length) {
      return apiProducts.filter((p) => p.visible !== false);
    }
    if (!apiError) return STATIC_PRODUCTS;
    return getAdminState().products.filter((p) => {
      const inv = getAdminState().inventory[p.id];
      return inv?.visible !== false;
    });
  }, [apiProducts, apiError, state]);

  const collections = useMemo(() => state.collections, [state]);
  const home = useMemo(() => state.home, [state]);
  const story = useMemo(() => state.story, [state]);
  const settings = useMemo(() => state.settings, [state]);

  const getProduct = useCallback((routeId) => {
    const n = Number(routeId);
    const byRoute = (list) => {
      if (!list?.length) return null;
      if (!Number.isNaN(n)) return list.find((p) => p.idx === n) ?? null;
      return list.find((p) => p.id === routeId) ?? null;
    };
    return byRoute(apiProducts)
      ?? byRoute(getAdminState().products)
      ?? byRoute(STATIC_PRODUCTS)
      ?? null;
  }, [apiProducts, state]);

  const getCollection = useCallback((id) => getCollectionById(id), [state]);

  const getCollectionForProduct = useCallback((product) => {
    return findCollectionForProduct(state.collections, product);
  }, [state.collections]);

  const getProductEditionLabel = useCallback((product) => {
    return productEditionDisplay(product, state.collections);
  }, [state.collections]);

  const getCollectionProducts = useCallback((collection) => {
    const allProducts = apiProducts?.length
      ? apiProducts
      : getAdminState().products.length
        ? getAdminState().products
        : STATIC_PRODUCTS;
    return getCollectionProductsResolved(collection, allProducts, getProduct);
  }, [getProduct, apiProducts]);

  const getProductsByIds = useCallback((ids) => {
    if (!ids?.length) return [];
    return ids.map((id) => getProduct(id)).filter(Boolean);
  }, [getProduct]);

  const value = useMemo(
    () => ({
      products,
      collections,
      home,
      story,
      settings,
      inventory: state.inventory,
      catalogSource: apiProducts ? 'api' : apiError ? 'local' : 'static',
      getProduct,
      getCollection,
      getCollectionForProduct,
      getProductEditionLabel,
      getCollectionProducts,
      getProductsByIds,
      refreshCatalog: refreshApiProducts,
    }),
    [products, collections, home, story, settings, state.inventory, apiProducts, apiError, getProduct, getCollection, getCollectionForProduct, getProductEditionLabel, getCollectionProducts, getProductsByIds, refreshApiProducts],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
