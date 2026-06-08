export default function PdpImage({ image, alt = '', caption, className = '' }) {
  if (!image?.url) return null;
  const ratio = image.ratio || '4/5';

  return (
    <figure className={`pdp-figure ${className}`.trim()}>
      <div className="pdp-figure__frame" style={{ aspectRatio: ratio }}>
        <img src={image.url} alt={alt} loading="lazy" decoding="async" />
      </div>
      {(caption || image.label) ? (
        <figcaption className="pdp-figure__caption">
          <span>{caption || image.label}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
