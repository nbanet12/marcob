import { useEffect, useRef, useState } from 'react';

let loadPromise;

function loadDaumPostcode() {
  if (typeof window !== 'undefined' && window.daum?.Postcode) {
    return Promise.resolve(window.daum.Postcode);
  }
  if (!loadPromise) {
    loadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
      script.async = true;
      script.onload = () => {
        if (window.daum?.Postcode) resolve(window.daum.Postcode);
        else reject(new Error('주소 검색을 불러오지 못했습니다.'));
      };
      script.onerror = () => {
        loadPromise = null;
        reject(new Error('주소 검색을 불러오지 못했습니다.'));
      };
      document.head.appendChild(script);
    });
  }
  return loadPromise;
}

export default function AddressSearch({ zip, address, detail, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [searchError, setSearchError] = useState('');
  const embedRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const detailRef = useRef(detail);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    detailRef.current = detail;
  }, [detail]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    loadDaumPostcode()
      .then((Postcode) => {
        if (cancelled || !embedRef.current) return;
        embedRef.current.innerHTML = '';
        const widget = new Postcode({
          oncomplete(data) {
            const line = data.roadAddress || data.jibunAddress || '';
            onChangeRef.current({
              zip: data.zonecode || '',
              address: line,
              detail: detailRef.current || '',
            });
            setOpen(false);
          },
          onclose() {
            setOpen(false);
          },
          width: '100%',
          height: '100%',
        });
        widget.embed(embedRef.current);
      })
      .catch((err) => {
        if (!cancelled) {
          setSearchError(err.message || '주소 검색을 불러오지 못했습니다.');
          setOpen(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <div className={`checkout-address${error ? ' checkout-address--error' : ''}`}>
      <div className="checkout-address__zip">
        <input
          className="auth-field__input"
          value={zip || ''}
          readOnly
          placeholder="우편번호"
          aria-label="우편번호"
        />
        <button
          type="button"
          className="btn ghost checkout-address__search"
          onClick={() => {
            setSearchError('');
            setOpen((v) => !v);
          }}
        >
          {open ? '닫기' : '주소 검색'}
        </button>
      </div>
      <input
        className="auth-field__input"
        value={address || ''}
        readOnly
        placeholder="도로명 주소"
        aria-label="도로명 주소"
      />
      <input
        className="auth-field__input"
        value={detail || ''}
        onChange={(e) => onChange({ zip, address, detail: e.target.value })}
        placeholder="상세 주소 (동·호수)"
        aria-label="상세 주소"
        autoComplete="address-line2"
      />
      {open ? <div ref={embedRef} className="checkout-address__embed" /> : null}
      {searchError || error ? (
        <p className="auth-field__error">{searchError || error}</p>
      ) : null}
    </div>
  );
}
