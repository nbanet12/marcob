import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetchProducts } from '../api/catalogApi';
import { apiFetchCollections, apiFetchContent } from '../api/commerceApi';
import {
  cacheApiSnapshot,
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
  const [apiCollections, setApiCollections] = useState(null);
  const [cms, setCms] = useState(null);

  const refreshApiProducts = useCallback(async () => {
    try {
      const data = await apiFetchProducts();
      setApiProducts(data);
      setApiError(false);
      cacheApiSnapshot({ products: data });
    } catch {
      setApiError(true);
    }
  }, []);

  const refreshApiCollections = useCallback(async () => {
    try {
      const data = await apiFetchCollections();
      setApiCollections(data);
      cacheApiSnapshot({ collections: data });
    } catch {
      setApiCollections(null);
    }
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const [home, story, settings, appearance] = await Promise.all([
        apiFetchContent('home'),
        apiFetchContent('story'),
        apiFetchContent('settings'),
        apiFetchContent('appearance'),
      ]);
      setCms({ home, story, settings, appearance });
      cacheApiSnapshot({ home, story, settings, appearance });
    } catch {
      setCms(null);
    }
  }, []);

  useEffect(() => {
    refreshApiProducts();
    refreshApiCollections();
    refreshContent();
    const refreshLocal = () => setState(getAdminState());
    const unsub = subscribeAdminState(refreshLocal);
    const onCatalog = () => {
      refreshApiProducts();
      refreshApiCollections();
      refreshContent();
    };
    window.addEventListener('marcob-admin-update', refreshLocal);
    window.addEventListener('marcob-catalog-refresh', onCatalog);
    return () => {
      unsub();
      window.removeEventListener('marcob-admin-update', refreshLocal);
      window.removeEventListener('marcob-catalog-refresh', onCatalog);
    };
  }, [refreshApiProducts, refreshApiCollections, refreshContent]);

  const products = useMemo(() => {
    const list = apiProducts ?? state.products;
    return (list || []).filter((p) => p.visible !== false);
  }, [apiProducts, state.products]);

  const collections = useMemo(() => {
    if (apiCollections) return apiCollections;
    return state.collections || [];
  }, [apiCollections, state.collections]);

  const home = useMemo(() => cms?.home ?? state.home, [cms, state]);
  const story = useMemo(() => cms?.story ?? state.story, [cms, state]);
  const settings = useMemo(() => ({
    bagEnabled: true,
    reservationEnabled: true,
    ...(cms?.settings ?? state.settings ?? {}),
    customPageEnabled: cms?.settings?.customPageEnabled === true,
    footerNewsletterEnabled: false,
  }), [cms, state]);

  const appearance = useMemo(() => cms?.appearance ?? {}, [cms]);

  const inventory = useMemo(
    () => (apiProducts ? {} : (state.inventory || {})),
    [apiProducts, state.inventory],
  );

  const getProduct = useCallback((routeId) => {
    const n = Number(routeId);
    const byRoute = (list) => {
      if (!list?.length) return null;
      if (routeId != null && routeId !== '' && !Number.isNaN(n)) {
        const byIdx = list.find((p) => p.idx === n);
        if (byIdx) return byIdx;
      }
      const key = String(routeId ?? '');
      return list.find((p) => p.id === routeId || String(p.idx) === key) ?? null;
    };
    return byRoute(apiProducts ?? state.products);
  }, [apiProducts, state.products]);

  const getCollection = useCallback(
    (id) => collections.find((c) => c.id === id) ?? getCollectionById(id),
    [collections],
  );

  const getCollectionForProduct = useCallback((product) => {
    return findCollectionForProduct(collections, product);
  }, [collections]);

  const getProductEditionLabel = useCallback((product) => {
    return productEditionDisplay(product, collections);
  }, [collections]);

  const getCollectionProducts = useCallback((collection) => {
    const allProducts = apiProducts ?? state.products;
    return getCollectionProductsResolved(collection, allProducts, getProduct);
  }, [getProduct, apiProducts, state.products]);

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
      appearance,
      inventory,
      catalogSource: apiProducts ? 'api' : apiError ? 'fallback' : 'loading',
      getProduct,
      getCollection,
      getCollectionForProduct,
      getProductEditionLabel,
      getCollectionProducts,
      getProductsByIds,
      refreshCatalog: refreshApiProducts,
      refreshCollections: refreshApiCollections,
      refreshContent,
    }),
    [products, collections, home, story, settings, appearance, inventory, apiProducts, apiError, getProduct, getCollection, getCollectionForProduct, getProductEditionLabel, getCollectionProducts, getProductsByIds, refreshApiProducts, refreshApiCollections, refreshContent],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
