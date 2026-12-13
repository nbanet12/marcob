import { useEffect, useState } from 'react';
import { HOME_MOBILE_BREAKPOINT, visibleFrameSrc } from '../lib/homeFrame';

function useNarrowViewport(maxWidth) {
  const query = `(max-width: ${maxWidth}px)`;
  const [narrow, setNarrow] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia(query).matches
  ));
  useEffect(() => {
    const media = window.matchMedia(query);
    const sync = () => setNarrow(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [query]);
  return narrow;
}

/**
 * 지금 화면 너비에 맞는 이미지만 넣는다.
 * 웹·모바일 파일을 둘 다 받아 두고 한쪽을 숨기지 않는다.
 */
export default function ResponsiveFrame({
  webSrc,
  mobileSrc,
  alt = '',
  imgClassName = '',
  priority = false,
}) {
  const narrow = useNarrowViewport(HOME_MOBILE_BREAKPOINT);
  const src = visibleFrameSrc(webSrc, mobileSrc, narrow);
  if (!src) return null;
  const imgClass = imgClassName ? ` ${imgClassName}` : '';
  return (
    <span className="home-frame">
      <img
        className={`home-frame__web${imgClass}`}
        src={src}
        alt={alt}
        decoding="async"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'low'}
      />
    </span>
  );
}
