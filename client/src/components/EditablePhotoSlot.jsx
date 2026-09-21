import { useHomeImageEdit } from '../context/HomeImageEdit';

/**
 * Wraps placeholder or custom image. In edit mode, click replaces image via file picker.
 */
export default function EditablePhotoSlot({
  slotId,
  className = '',
  style,
  ratio,
  children,
}) {
  const { editMode, pickSlot, resolveImageSrc } = useHomeImageEdit();
  const src = resolveImageSrc({ slotId });

  const handleClick = (e) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    pickSlot(slotId);
  };

  const wrapStyle = {
    position: 'relative',
    overflow: 'hidden',
    ...(ratio ? { aspectRatio: ratio } : {}),
    ...style,
  };

  if (src) {
    return (
      <div
        className={`editable-photo${editMode ? ' editable-photo--edit' : ''} ${className}`}
        style={wrapStyle}
        onClick={editMode ? handleClick : undefined}
        role={editMode ? 'button' : undefined}
        tabIndex={editMode ? 0 : undefined}
        onKeyDown={editMode ? (e) => e.key === 'Enter' && handleClick(e) : undefined}
      >
        <img className="editable-photo-img" src={src} alt="" loading="lazy" decoding="async" />
        {editMode && <span className="editable-photo-badge">Tap to change</span>}
      </div>
    );
  }

  return (
    <div
      className={`editable-photo ${editMode ? 'editable-photo--edit editable-photo--empty' : ''} ${className}`}
      style={wrapStyle}
      onClick={editMode ? handleClick : undefined}
      role={editMode ? 'button' : undefined}
      tabIndex={editMode ? 0 : undefined}
      onKeyDown={editMode ? (e) => e.key === 'Enter' && handleClick(e) : undefined}
    >
      {children}
      {editMode && <span className="editable-photo-badge">Tap to add image</span>}
    </div>
  );
}
