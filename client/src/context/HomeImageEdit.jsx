import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const HomeImageEditContext = createContext(null);

export const HOME_IMAGE_SLOTS = {
  hero: 'home-hero',
  cardA: 'home-card-a',
  cardB: 'home-card-b',
  cardC: 'home-card-c',
  cardD: 'home-card-d',
  cardE: 'home-card-e',
};

export function HomeImageEditProvider({ children }) {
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

  useEffect(() => {
    document.body.classList.toggle('home-image-edit-active', editMode);
    return () => document.body.classList.remove('home-image-edit-active');
  }, [editMode]);

  const value = {
    editMode,
    setEditMode,
    pickSlot,
    getImage,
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
