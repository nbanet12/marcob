/** Resize before upload; the API also validates and resizes JPEG/PNG from direct clients. */
export async function optimizeImageUpload(file, { role = 'gallery' } = {}) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('JPG, PNG, WebP 이미지를 선택해 주세요.');
  }
  if (file.size > 20 * 1024 * 1024) throw new Error('원본 이미지는 20MB 이하로 선택해 주세요.');
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('이미지를 읽을 수 없습니다. 다른 파일을 선택해 주세요.');
  });
  try {
    const maxWidth = role === 'detail' ? 1800 : role === 'card' ? 960 : 2400;
    const maxHeight = role === 'detail' ? 12000 : role === 'card' ? 960 : 2400;
    const quality = role === 'card' ? 0.8 : 0.84;
    const scale = Math.min(1, maxWidth / bitmap.width, maxHeight / bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('이미지 변환을 시작할 수 없습니다.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // WebP preserves transparency and modern browsers support both encoding and display.
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (!blob) throw new Error('이미지 변환에 실패했습니다.');
    if (blob.size > 10 * 1024 * 1024) throw new Error('이미지를 나누거나 해상도를 줄여 10MB 이하로 업로드해 주세요.');
    // Always use normalized pixels: returning the original could reintroduce EXIF rotation.
    const extension = blob.type === 'image/webp' ? 'webp' : 'png';
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${extension}`, { type: blob.type });
  } finally {
    bitmap.close();
  }
}
