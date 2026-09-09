export default function PdpImage({ image, alt = '', caption, className = '' }) {
  if (!image?.url) return null;
  const ratio = image.ratio && image.ratio !== 'auto' ? image.ratio : null;

  return (
    <figure className={`pdp-figure ${className}`.trim()}>
      <div className="pdp-figure__frame pdp-figure__frame--natural" style={ratio ? { aspectRatio: ratio } : undefined}>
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
