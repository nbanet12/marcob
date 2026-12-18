import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './Auth';
import { apiFetchProducts } from '../api/catalogApi';
import { apiFetchCollections, apiFetchContent } from '../api/commerceApi';
import { PRODUCTS as FALLBACK_PRODUCTS } from '../data';
import {
  cacheApiSnapshot,
  DEFAULT_HOME,
  DEFAULT_SILVER,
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
  const { isAdmin, ready: authReady } = useAuth();
  const [state, setState] = useState(getAdminState);
  const [apiProducts, setApiProducts] = useState(null);
  const [apiError, setApiError] = useState(false);
  const [apiCollections, setApiCollections] = useState(null);
  const [cms, setCms] = useState(null);

  const refreshApiProducts = useCallback(async () => {
    try {
      const data = await apiFetchProducts();
      setApiProducts(Array.isArray(data) ? data : []);
      setApiError(false);
      if (Array.isArray(data) && data.length) {
        cacheApiSnapshot({ products: data });
      }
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
      const [home, story, settings, appearance, silver] = await Promise.all([
        apiFetchContent('home'),
        apiFetchContent('story'),
        apiFetchContent('settings'),
        apiFetchContent('appearance'),
        apiFetchContent('silver').catch(() => null),
      ]);
      setCms({ home, story, settings, appearance, silver });
      cacheApiSnapshot({ home, story, settings, appearance, ...(silver ? { silver } : {}) });
    } catch {
      setCms(null);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return undefined;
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
  }, [authReady, isAdmin, refreshApiProducts, refreshApiCollections, refreshContent]);

  const catalogList = useMemo(() => {
    const raw = Array.isArray(apiProducts) && apiProducts.length
      ? apiProducts
      : state.products?.length
        ? state.products
        : FALLBACK_PRODUCTS;
    return isAdmin ? raw : raw.filter((product) => !product.adminOnly);
  }, [apiProducts, state.products, isAdmin]);

  const products = useMemo(
    () => catalogList.filter((p) => p.visible !== false),
    [catalogList],
  );

  const collections = useMemo(() => {
    if (apiCollections) return apiCollections;
    return state.collections || [];
  }, [apiCollections, state.collections]);

  const home = useMemo(() => {
    const raw = { ...DEFAULT_HOME, ...(cms?.home ?? state.home ?? {}) };
    return {
      ...raw,
      featuredProductIds: raw.featuredProductIds?.length ? raw.featuredProductIds : DEFAULT_HOME.featuredProductIds,
      stickyShowcaseA: raw.stickyShowcaseA?.length ? raw.stickyShowcaseA : DEFAULT_HOME.stickyShowcaseA,
      stickyShowcaseB: raw.stickyShowcaseB?.length ? raw.stickyShowcaseB : DEFAULT_HOME.stickyShowcaseB,
    };
  }, [cms, state]);
  const story = useMemo(() => cms?.story ?? state.story, [cms, state]);
  const silver = useMemo(() => {
    const raw = cms?.silver ?? state.silver ?? {};
    return {
      ...DEFAULT_SILVER,
      ...raw,
      history: Array.isArray(raw.history) ? raw.history : DEFAULT_SILVER.history,
    };
  }, [cms, state]);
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
    return byRoute(catalogList);
  }, [catalogList]);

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
    return getCollectionProductsResolved(collection, catalogList, getProduct);
  }, [getProduct, catalogList]);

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
      silver,
      settings,
      appearance,
      inventory,
      catalogSource: apiProducts?.length ? 'api' : (apiError || apiProducts?.length === 0) ? 'fallback' : 'loading',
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
    [products, collections, home, story, silver, settings, appearance, inventory, apiProducts, apiError, getProduct, getCollection, getCollectionForProduct, getProductEditionLabel, getCollectionProducts, getProductsByIds, refreshApiProducts, refreshApiCollections, refreshContent],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
