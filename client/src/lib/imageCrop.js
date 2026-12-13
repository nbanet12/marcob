export const CROP_OUTPUT_MIN = 64;
export const CROP_OUTPUT_MAX = 2400;

const MIN_CROP = 32;

export function initialCrop(imageWidth, imageHeight, ratio) {
  const bounds = { width: Math.max(1, imageWidth), height: Math.max(1, imageHeight) };
  if (!ratio) return { x: 0, y: 0, w: bounds.width, h: bounds.height };
  const aspect = ratio[0] / ratio[1];
  let w = bounds.width;
  let h = w / aspect;
  if (h > bounds.height) {
    h = bounds.height;
    w = h * aspect;
  }
  return fitCrop({ x: (bounds.width - w) / 2, y: (bounds.height - h) / 2, w, h }, bounds, aspect);
}

export function moveCrop(crop, dx, dy, bounds) {
  return fitCrop({ ...crop, x: crop.x + dx, y: crop.y + dy }, bounds, null);
}

export function resizeCrop(crop, handle, dx, dy, bounds, ratio) {
  const aspect = ratio ? ratio[0] / ratio[1] : null;
  let x = crop.x;
  let y = crop.y;
  let w = crop.w;
  let h = crop.h;
  if (handle.includes('e')) w += dx;
  if (handle.includes('w')) {
    x += dx;
    w -= dx;
  }
  if (handle.includes('s')) h += dy;
  if (handle.includes('n')) {
    y += dy;
    h -= dy;
  }
  const minW = Math.min(MIN_CROP, bounds.width);
  const minH = Math.min(MIN_CROP, bounds.height);
  if (w < minW) {
    if (handle.includes('w')) x -= minW - w;
    w = minW;
  }
  if (h < minH) {
    if (handle.includes('n')) y -= minH - h;
    h = minH;
  }
  if (aspect) {
    const fromWidth = handle.includes('e') || handle.includes('w');
    const fromHeight = handle.includes('n') || handle.includes('s');
    if (fromWidth && (!fromHeight || Math.abs(dx) >= Math.abs(dy))) h = w / aspect;
    else w = h * aspect;
    if (handle.includes('w')) x = crop.x + crop.w - w;
    else if (!handle.includes('e')) x = crop.x + (crop.w - w) / 2;
    if (handle.includes('n')) y = crop.y + crop.h - h;
    else if (!handle.includes('s')) y = crop.y + (crop.h - h) / 2;
  }
  return fitCrop({ x, y, w, h }, bounds, aspect);
}

export function sizeFromWidth(crop, width) {
  return linkedSize(crop, width, null);
}

export function sizeFromHeight(crop, height) {
  return linkedSize(crop, null, height);
}

export function defaultOutput(crop, maxHeight) {
  const cap = Number(maxHeight);
  if (Number.isFinite(cap) && cap > 0) {
    return sizeFromHeight(crop, Math.min(1600, Math.max(200, cap)));
  }
  if (crop.w >= crop.h) return sizeFromWidth(crop, Math.min(crop.w, CROP_OUTPUT_MAX));
  return sizeFromHeight(crop, Math.min(crop.h, CROP_OUTPUT_MAX));
}

export function containRect(imageWidth, imageHeight, stageWidth, stageHeight) {
  const scale = Math.min(stageWidth / imageWidth, stageHeight / imageHeight);
  const w = imageWidth * scale;
  const h = imageHeight * scale;
  return {
    x: (stageWidth - w) / 2,
    y: (stageHeight - h) / 2,
    w,
    h,
    scale,
  };
}

function linkedSize(crop, width, height) {
  const aspect = crop.w / crop.h;
  let w = Number(width);
  let h = Number(height);
  if (!Number.isFinite(w) || w <= 0) w = Number.isFinite(h) && h > 0 ? h * aspect : crop.w;
  if (!Number.isFinite(h) || h <= 0) h = w / aspect;
  if (width != null && Number.isFinite(Number(width)) && Number(width) > 0) {
    w = clampInt(w, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
    h = Math.round(w / aspect);
  } else {
    h = clampInt(h, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
    w = Math.round(h * aspect);
  }
  if (h > CROP_OUTPUT_MAX) {
    h = CROP_OUTPUT_MAX;
    w = clampInt(h * aspect, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
  } else if (h < CROP_OUTPUT_MIN) {
    h = CROP_OUTPUT_MIN;
    w = clampInt(h * aspect, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
  }
  if (w > CROP_OUTPUT_MAX) {
    w = CROP_OUTPUT_MAX;
    h = clampInt(w / aspect, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
  } else if (w < CROP_OUTPUT_MIN) {
    w = CROP_OUTPUT_MIN;
    h = clampInt(w / aspect, CROP_OUTPUT_MIN, CROP_OUTPUT_MAX);
  }
  return { width: w, height: h };
}

function fitCrop(crop, bounds, aspect) {
  const minW = Math.min(MIN_CROP, bounds.width);
  const minH = Math.min(MIN_CROP, bounds.height);
  let w = Math.max(minW, crop.w);
  let h = Math.max(minH, crop.h);
  if (aspect) {
    h = w / aspect;
    if (w > bounds.width) {
      w = bounds.width;
      h = w / aspect;
    }
    if (h > bounds.height) {
      h = bounds.height;
      w = h * aspect;
    }
    if (w < minW) {
      w = minW;
      h = w / aspect;
    }
    if (h < minH) {
      h = minH;
      w = h * aspect;
    }
  } else {
    w = Math.min(w, bounds.width);
    h = Math.min(h, bounds.height);
  }
  let x = clamp(crop.x, 0, Math.max(0, bounds.width - w));
  let y = clamp(crop.y, 0, Math.max(0, bounds.height - h));
  if (x + w > bounds.width) w = bounds.width - x;
  if (y + h > bounds.height) h = bounds.height - y;
  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.max(1, Math.round(w)),
    h: Math.max(1, Math.round(h)),
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampInt(value, min, max) {
  return clamp(Math.round(value), min, max);
}
