import { Reveal } from '../index';
import PdpImage from './PdpImage';

/** 상세 이미지 — 스와이프와 별개로 원본 비율 그대로 아래로 스크롤 */
export default function PdpDetailStack({ product, details }) {
  if (!details?.length) return null;

  return (
    <section className="pdp-detail-stack" aria-label="Product detail images">
      {details.map((img, i) => (
        <Reveal key={`${img.url}-${i}`} delay={i * 50}>
          <PdpImage
            image={img}
            alt={`${product.name} — ${img.label || `detail ${i + 1}`}`}
            caption={img.label || `Detail ${String(i + 1).padStart(2, '0')}`}
          />
        </Reveal>
      ))}
    </section>
  );
}
