import { Reveal } from '../index';
import PdpImage from './PdpImage';

/** 상세 이미지(슬롯 1–5) — 업로드된 것만 아래로 세로 나열 */
export default function PdpDetailStack({ product, details }) {
  if (!details?.length) return null;

  return (
    <section className="pdp-detail-stack" aria-label="Product detail images">
      {details.map((img, i) => (
        <Reveal key={img.slot ?? i} delay={i * 50}>
          <PdpImage
            image={img}
            alt={`${product.name} — ${img.label || `detail ${i + 1}`}`}
            caption={img.label || `Detail 0${i + 1}`}
          />
        </Reveal>
      ))}
    </section>
  );
}
