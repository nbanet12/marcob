import { frameSources } from '../lib/homeFrame';

/**
 * 웹·모바일 이미지를 겹쳐 두고, 900px 이하에서는 모바일 이미지만 보여 준다.
 * 모바일 이미지가 없으면 웹 이미지를 그대로 쓴다.
 */
export default function ResponsiveFrame({
  webSrc,
  mobileSrc,
  alt = '',
  imgClassName = '',
  priority = false,
}) {
  const { web, mobile } = frameSources(webSrc, mobileSrc);
  if (!web && !mobile) return null;
  const pair = Boolean(mobile);
  const imgClass = imgClassName ? ` ${imgClassName}` : '';
  return (
    <span className={`home-frame${pair ? ' home-frame--pair' : ''}`}>
      {web ? (
        <img
          className={`home-frame__web${imgClass}`}
          src={web}
          alt={alt}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
        />
      ) : null}
      {pair ? (
        <img
          className={`home-frame__mobile${imgClass}`}
          src={mobile}
          alt=""
          decoding="async"
          loading="lazy"
        />
      ) : null}
    </span>
  );
}
