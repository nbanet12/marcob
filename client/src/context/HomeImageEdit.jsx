import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getProductImage, getProductImageForSlot } from '../assets/homeImages';

export { HOME_IMAGE_SLOTS } from '../assets/homeImages';

const HomeImageEditContext = createContext(null);

export function HomeImageEditProvider({ children, liveImages = false }) {
  const [editMode, setEditMode] = useState(false);
  const [images, setImages] = useState({});
  const [pendingSlot, setPendingSlot] = useState(null);
  const fileRef = useRef(null);

  const pickSlot = useCallback((slotId) => {
    if (!editMode) return;
    setPendingSlot(slotId);
    fileRef.current?.click();
  }, [editMode]);

  const onFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    const slot = pendingSlot;
    e.target.value = '';
    setPendingSlot(null);
    if (!file || !slot) return;
    if (!file.type.startsWith('image/')) return;

    const url = URL.createObjectURL(file);
    setImages((prev) => {
      if (prev[slot]) URL.revokeObjectURL(prev[slot]);
      return { ...prev, [slot]: url };
    });
  }, [pendingSlot]);

  const getImage = useCallback((slotId) => images[slotId] ?? null, [images]);

  const resolveImageSrc = useCallback(({ slotId, productId } = {}) => {
    const custom = slotId ? images[slotId] : null;
    if (custom) return custom;
    if (!liveImages) return null;
    if (productId) return getProductImage(productId);
    if (slotId) return getProductImageForSlot(slotId);
    return null;
  }, [images, liveImages]);

  useEffect(() => {
    document.body.classList.toggle('home-image-edit-active', editMode);
    return () => document.body.classList.remove('home-image-edit-active');
  }, [editMode]);

  const value = {
    editMode,
    setEditMode,
    pickSlot,
    getImage,
    resolveImageSrc,
    liveImages,
    images,
  };

  return (
    <HomeImageEditContext.Provider value={value}>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        aria-hidden="true"
        onChange={onFileChange}
      />
      {children}
    </HomeImageEditContext.Provider>
  );
}

export function useHomeImageEdit() {
  const ctx = useContext(HomeImageEditContext);
  if (!ctx) throw new Error('useHomeImageEdit must be used within HomeImageEditProvider');
  return ctx;
}
