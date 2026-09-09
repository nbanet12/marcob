import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetchProducts } from '../api/catalogApi';
import { apiFetchCollections, apiFetchContent } from '../api/commerceApi';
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
  const [apiCollections, setApiCollections] = useState(null);
  const [cms, setCms] = useState(null);

  const refreshApiProducts = useCallback(async () => {
    try {
      const data = await apiFetchProducts();
      setApiProducts(data);
      setApiError(false);
    } catch {
      setApiError(true);
    }
  }, []);

  const refreshApiCollections = useCallback(async () => {
    try {
      const data = await apiFetchCollections();
      setApiCollections(data);
    } catch {
      setApiCollections(null);
    }
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const [home, story, settings] = await Promise.all([
        apiFetchContent('home'),
        apiFetchContent('story'),
        apiFetchContent('settings'),
      ]);
      setCms({ home, story, settings });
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
    if (apiProducts?.length) {
      return apiProducts.filter((p) => p.visible !== false);
    }
    if (!apiError) return STATIC_PRODUCTS;
    return getAdminState().products.filter((p) => {
      const inv = getAdminState().inventory[p.id];
      return inv?.visible !== false;
    });
  }, [apiProducts, apiError, state]);

  const collections = useMemo(() => {
    if (!apiCollections?.length) return state.collections;
    return apiCollections.map((c) => {
      const local = state.collections.find((l) => l.id === c.id);
      return {
        ...(local || {}),
        ...c,
        palette: c.palette?.length ? c.palette : (local?.palette || ['#ebe5d8', '#c4a472', '#0c0b09']),
        tagline: c.tagline ?? local?.tagline ?? c.title,
        focus: c.focus ?? local?.focus ?? '',
        note: c.note ?? local?.note ?? c.sub ?? '',
        highlights: c.highlights?.length ? c.highlights : (local?.highlights ?? []),
        mood: c.mood?.length ? c.mood : (local?.mood ?? []),
        status: c.status ?? local?.status ?? 'archive',
      };
    });
  }, [apiCollections, state]);
  const home = useMemo(() => cms?.home ?? state.home, [cms, state]);
  const story = useMemo(() => cms?.story ?? state.story, [cms, state]);
  const settings = useMemo(() => ({
    bagEnabled: true,
    reservationEnabled: true,
    footerNewsletterEnabled: true,
    ...(cms?.settings ?? state.settings ?? {}),
  }), [cms, state]);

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
    if (apiProducts) return byRoute(apiProducts);
    if (!apiError) return byRoute(STATIC_PRODUCTS);
    return byRoute(getAdminState().products);
  }, [apiProducts, apiError]);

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
      refreshCollections: refreshApiCollections,
      refreshContent,
    }),
    [products, collections, home, story, settings, state.inventory, apiProducts, apiError, getProduct, getCollection, getCollectionForProduct, getProductEditionLabel, getCollectionProducts, getProductsByIds, refreshApiProducts, refreshApiCollections, refreshContent],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
