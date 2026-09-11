import { useRef } from 'react';
import { IMAGE_ROLE_DETAIL, IMAGE_ROLE_GALLERY } from '../../api/catalogApi';

function Tiles({
  title,
  role,
  items,
  uploading,
  uploadProgress,
  disabled,
  onAdd,
  onBlocked,
  onRemove,
  onMove,
}) {
  const fileRef = useRef(null);
  const busy = uploading === role;
  const progress = busy && uploadProgress?.total > 1
    ? `업로드 중 ${uploadProgress.done}/${uploadProgress.total}`
    : null;

  const openPicker = () => {
    if (busy) return;
    if (disabled) {
      onBlocked?.();
      return;
    }
    fileRef.current?.click();
  };

  return (
    <>
      {items.map((img, i) => (
        <div key={`${role}-${img.url}-${i}`} className="admin-image-tile">
          <img src={img.url} alt="" />
          <span className="admin-image-tile__tag">{title}{i === 0 && role === IMAGE_ROLE_GALLERY ? ' · 대표' : ''}</span>
          <div className="admin-image-tile__tools">
            <button type="button" disabled={i === 0} onClick={() => onMove(role, i, -1)} title="앞으로">↑</button>
            <button type="button" disabled={i === items.length - 1} onClick={() => onMove(role, i, 1)} title="뒤로">↓</button>
            <button type="button" onClick={() => onRemove(role, i)} title="삭제">×</button>
          </div>
        </div>
      ))}
      <button type="button" className="admin-image-tile--add" disabled={busy} onClick={openPicker}>
        {busy ? (progress || '업로드 중…') : `+ ${title}`}
      </button>
      <input
        ref={fileRef}
        className="admin-file-input"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/*"
        multiple
        tabIndex={-1}
        onChange={(e) => onAdd(role, e)}
      />
    </>
  );
}

export default function ProductImageLists({
  gallery,
  details,
  uploading,
  uploadProgress,
  disabled,
  onAdd,
  onBlocked,
  onRemove,
  onMove,
}) {
  return (
    <div className="admin-image-tiles">
      <Tiles
        title="스와이프"
        role={IMAGE_ROLE_GALLERY}
        items={gallery}
        uploading={uploading}
        uploadProgress={uploadProgress}
        disabled={disabled}
        onAdd={onAdd}
        onBlocked={onBlocked}
        onRemove={onRemove}
        onMove={onMove}
      />
      <Tiles
        title="상세"
        role={IMAGE_ROLE_DETAIL}
        items={details}
        uploading={uploading}
        uploadProgress={uploadProgress}
        disabled={disabled}
        onAdd={onAdd}
        onBlocked={onBlocked}
        onRemove={onRemove}
        onMove={onMove}
      />
    </div>
  );
}
