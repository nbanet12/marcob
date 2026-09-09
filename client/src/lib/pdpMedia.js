import { splitProductImages } from '../api/catalogApi';

export function getPdpMedia(product) {
  const { gallery, details } = splitProductImages(product);
  return {
    gallery,
    details,
    hero: gallery[0] || null,
    hasUploads: !!(gallery.length || details.length),
  };
}
