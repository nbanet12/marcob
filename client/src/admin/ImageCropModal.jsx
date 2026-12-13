import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CompactField } from './components';
import { parseRatio } from '../lib/homeFrame';
import {
  containRect,
  defaultOutput,
  initialCrop,
  moveCrop,
  resizeCrop,
  sizeFromHeight,
  sizeFromWidth,
} from '../lib/imageCrop';

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

function insetFrame(frame) {
  return { ...frame, x: frame.x + 18, y: frame.y + 18 };
}

export default function ImageCropModal({
  file,
  label,
  ratio,
  maxHeight,
  ratioPresets = null,
  onRatioPick,
  onCancel,
  onApply,
}) {
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const ratioPair = useMemo(() => parseRatio(ratio), [ratio]);
  const [bitmap, setBitmap] = useState(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState(null);
  const [lockRatio, setLockRatio] = useState(ratioPair);
  const [output, setOutput] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [applyError, setApplyError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let loaded = null;
    setLoadError('');
    setBitmap(null);
    setCrop(null);
    Promise.resolve()
      .then(() => createImageBitmap(file, { imageOrientation: 'from-image' }))
      .catch(() => createImageBitmap(file))
      .then((next) => {
        if (cancelled) {
          next.close();
          return;
        }
        loaded = next;
        const first = initialCrop(next.width, next.height, ratioPair);
        setLockRatio(ratioPair);
        setBitmap(next);
        setCrop(first);
        setOutput({ ...defaultOutput(first, maxHeight), custom: false });
      })
      .catch(() => {
        if (!cancelled) setLoadError('이미지를 읽을 수 없습니다. 다른 파일을 선택해 주세요.');
      });
    return () => {
      cancelled = true;
      loaded?.close();
    };
  }, [file, ratio, maxHeight, ratioPair]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const measure = () => setStage({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [bitmap]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [busy, onCancel]);

  const frame = bitmap && stage.width > 0 && stage.height > 0
    ? insetFrame(containRect(
      bitmap.width,
      bitmap.height,
      Math.max(1, stage.width - 36),
      Math.max(1, stage.height - 36),
    ))
    : null;
  frameRef.current = frame;

  useEffect(() => {
    const canvas = stageRef.current?.querySelector('canvas');
    if (!canvas || !bitmap || !frame) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(frame.w * dpr));
    canvas.height = Math.max(1, Math.round(frame.h * dpr));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(bitmap, 0, 0, frame.w, frame.h);
  }, [bitmap, frame]);

  useEffect(() => {
    const move = (event) => {
      const drag = dragRef.current;
      const current = frameRef.current;
      if (!drag || !bitmap || !current?.scale) return;
      const dx = (event.clientX - drag.x) / current.scale;
      const dy = (event.clientY - drag.y) / current.scale;
      const limits = { width: bitmap.width, height: bitmap.height };
      const aspectLock = ratioPresets?.length ? null : lockRatio;
      const next = drag.handle === 'move'
        ? moveCrop(drag.crop, dx, dy, limits)
        : resizeCrop(drag.crop, drag.handle, dx, dy, limits, aspectLock);
      setCrop(next);
      setOutput((prev) => (
        prev?.custom
          ? { ...sizeFromWidth(next, prev.width), custom: true }
          : { ...defaultOutput(next, maxHeight), custom: false }
      ));
    };
    const stop = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
  }, [bitmap, maxHeight, lockRatio, ratioPresets]);

  const applyPreset = (value) => {
    if (!bitmap || busy) return;
    const pair = parseRatio(value);
    if (!pair) return;
    const next = initialCrop(bitmap.width, bitmap.height, pair);
    setCrop(next);
    setOutput((prev) => (
      prev?.custom
        ? { ...sizeFromWidth(next, prev.width), custom: true }
        : { ...defaultOutput(next, maxHeight), custom: false }
    ));
    onRatioPick?.(value);
  };

  const beginDrag = (handle, event) => {
    if (!crop) return;
    event.preventDefault();
    event.stopPropagation();
    dragRef.current = { handle, x: event.clientX, y: event.clientY, crop };
  };

  const apply = async () => {
    if (!bitmap || !crop || !output) return;
    setBusy(true);
    setApplyError('');
    try {
      const canvas = document.createElement('canvas');
      canvas.width = output.width;
      canvas.height = output.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('이미지를 만들지 못했습니다.');
      ctx.drawImage(bitmap, crop.x, crop.y, crop.w, crop.h, 0, 0, output.width, output.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
      const fileBlob = blob || await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      if (!fileBlob) throw new Error('이미지를 만들지 못했습니다.');
      const base = String(file.name || 'hero').replace(/\.[^.]+$/, '') || 'hero';
      const type = fileBlob.type || 'image/jpeg';
      const extension = type.includes('webp') ? 'webp' : 'jpg';
      await onApply(new File([fileBlob], `${base}-crop.${extension}`, { type }));
    } catch (err) {
      setApplyError(err.message || '이미지를 만들지 못했습니다.');
      setBusy(false);
    }
  };

  const box = frame && crop ? {
    left: frame.x + crop.x * frame.scale,
    top: frame.y + crop.y * frame.scale,
    width: crop.w * frame.scale,
    height: crop.h * frame.scale,
  } : null;

  return createPortal(
    <div className="admin-crop-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel();
    }}>
      <div className="admin-crop" role="dialog" aria-modal="true" aria-labelledby="admin-crop-title">
        <div className="admin-crop__head">
          <div>
            <div className="admin-crop__title" id="admin-crop-title">{label} 영역</div>
            <p>
              {ratioPresets?.length
                ? '9:16과 9:19는 점선을 그 비율로 맞춰 주는 선택입니다. 점선은 끌어서 자유롭게 바꿀 수 있습니다.'
                : lockRatio
                  ? `점선은 ${lockRatio[0]}:${lockRatio[1]} 비율입니다. 점선 안이 홈에 들어갑니다.`
                  : '점선을 끌어 홈에 넣을 영역을 고릅니다.'}
            </p>
          </div>
          <button type="button" className="admin-btn admin-btn--sm" onClick={onCancel} disabled={busy}>닫기</button>
        </div>
        {ratioPresets?.length ? (
          <div className="admin-crop__presets">
            <span className="admin-crop__presets-label">화면 비율로 점선</span>
            {ratioPresets.map((preset) => {
              const pair = parseRatio(preset.value);
              const pressed = Boolean(
                pair && crop?.h && Math.abs(crop.w / crop.h - pair[0] / pair[1]) < 0.04,
              );
              return (
                <button
                  key={preset.value}
                  type="button"
                  className="admin-btn admin-crop__preset"
                  aria-pressed={pressed}
                  disabled={!bitmap || busy}
                  onClick={() => applyPreset(preset.value)}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="admin-crop__stage" ref={stageRef}>
          {loadError ? <p className="admin-crop__status">{loadError}</p> : null}
          {!loadError && !bitmap ? <p className="admin-crop__status">이미지를 불러오는 중…</p> : null}
          {frame ? (
            <canvas
              style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}
            />
          ) : null}
          {box ? (
            <div
              className="admin-crop__box"
              style={box}
              onPointerDown={(event) => beginDrag('move', event)}
            >
              {HANDLES.map((handle) => (
                <span
                  key={handle}
                  data-handle={handle}
                  className={`admin-crop__handle admin-crop__handle--${handle}`}
                  onPointerDown={(event) => beginDrag(handle, event)}
                />
              ))}
            </div>
          ) : null}
        </div>
        <div className="admin-crop__size">
          <CompactField label="적용 너비(px)" hint={crop ? `선택 영역 ${crop.w}×${crop.h}px` : ''}>
            <input
              type="number"
              min="64"
              max="2400"
              value={output?.width ?? ''}
              disabled={!output || busy}
              onChange={(event) => {
                if (!crop) return;
                setOutput({ ...sizeFromWidth(crop, Number(event.target.value)), custom: true });
              }}
            />
          </CompactField>
          <CompactField label="적용 높이(px)">
            <input
              type="number"
              min="64"
              max="2400"
              value={output?.height ?? ''}
              disabled={!output || busy}
              onChange={(event) => {
                if (!crop) return;
                setOutput({ ...sizeFromHeight(crop, Number(event.target.value)), custom: true });
              }}
            />
          </CompactField>
        </div>
        {applyError ? <p className="admin-crop__error">{applyError}</p> : null}
        <div className="admin-crop__foot">
          <button type="button" className="admin-btn" onClick={onCancel} disabled={busy}>취소</button>
          <button type="button" className="admin-btn admin-btn--primary" onClick={apply} disabled={!crop || !output || busy}>
            {busy ? '적용 중…' : '이 영역으로 적용'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
