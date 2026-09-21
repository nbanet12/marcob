# 웹 분석 · SEO · 이미지 (요구사항 4, 5, 7, 9)

## 구현

- GA4: `VITE_GA_MEASUREMENT_ID`가 유효한 `G-…`일 때만 Google tag를 로드한다. SPA 경로 변경마다 `page_view`를 한 번 전송하고 관리자·로그인·인증·계정·주문·결제·문의 경로는 제외한다. 쿼리 문자열과 fragment는 보내지 않는다. 개발에서는 `VITE_GA_DEBUG=true`일 때만 동작한다.
- SEO: 한국어 문서 언어, 페이지별 title/description/canonical/Open Graph/Twitter 이미지, Organization/Product JSON-LD, 사이트맵과 robots를 제공한다. 이전 Render 주소가 고정된 canonical을 제거했다.
- 첫 HTML: 홈은 Vite 빌드 시 생성하고 나머지 페이지는 Vercel Function `client/api/storefront.mjs`가 공개 API를 조회해 메타정보와 간단한 본문을 생성한다. JavaScript를 실행하지 않는 공유 미리보기에서도 상품명/이미지가 나온다. React가 로드된 뒤 기존 화면으로 전환된다.
- 숨긴 상품·존재하지 않는 상품/컬렉션·알 수 없는 경로는 HTTP 404 + noindex, 닫힌 `/custom`도 404. 상품 API 장애는 잘못된 404 대신 503을 반환한다. 관리자/계정/결제는 noindex. HTML 응답은 캐시하지 않아 운영 설정 변경을 지연시키지 않는다.
- 상품 사이트맵에서 공개 예정이고 사전 노출도 꺼진 상품은 제외한다.
- 업로드: 브라우저에서 WebP 압축(품질 0.84), 갤러리 최대 2400×2400, 상세 최대 1800×12000, 비율 유지. PNG/WebP 투명도를 유지한다. EXIF 방향을 적용한 픽셀로 항상 재인코딩한다.
- 서버도 파일 실제 형식과 크기를 검사하고 JPEG/PNG를 재인코딩한다. 갤러리/상세 크기를 제한하고 5,000만 화소·10MB 초과를 거절한다. WebP는 헤더·크기·해상도를 검사한다. SVG/GIF/움직이는 WebP는 업로드 대상이 아니다.
- 첫 상품 이미지에 높은 로딩 우선순위, 나머지 갤러리/썸네일/홈 하단에 지연 로딩·비동기 디코딩을 적용한다. 관리자 코드는 별도 청크로 로드한다.

## GA 연결 순서

1. Google Analytics에서 GA4 속성과 웹 데이터 스트림을 만들고 실제 공개 도메인을 지정한다.
2. 측정 ID `G-…`를 Vercel 프로젝트의 **Production** 환경변수 `VITE_GA_MEASUREMENT_ID`에 입력하고 다시 빌드/배포한다. Vite 환경변수는 빌드 시 번들에 들어간다. API 서버에만 넣으면 적용되지 않는다.
3. 이 구현은 수동 페이지뷰 방식이다. 웹 스트림의 **향상된 측정 자동 수집을 끈다**. 특히 페이지 로드·브라우저 기록 변경을 중복 추적하거나 민감한 URL을 자동 수집하지 않도록 한다. 같은 사이트에 별도 GTM/gtag를 중복 삽입하지 않는다.
4. Preview에서 검증할 경우 해당 환경에 테스트 속성 ID와 `VITE_GA_DEBUG=true`를 사용한다. 운영에는 debug를 끈다.
5. GA DebugView에서 홈→샵→상품 이동마다 `page_view` 한 건과 갱신된 location/referrer를 확인한다. 로그인/주문/인증 URL 및 쿼리 값이 이벤트에 들어가지 않는지 확인한다. 광고차단기는 수집을 막을 수 있다.
6. 실제 운영 정책에 맞게 개인정보처리방침의 분석 도구 사용 내용을 확인한다. 구매 전환·매출 이벤트 및 동의관리 플랫폼 연결은 이번 페이지뷰 범위에 포함하지 않았다.

[Google SPA 측정](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications), [수동 페이지뷰](https://developers.google.com/analytics/devguides/collection/ga4/views)를 기준으로 구현했다.

## SEO 배포 준비

- Vercel Root Directory는 `client`, Build Command는 `npm run build`. `client/vercel.json`의 함수 설정과 rewrite를 함께 배포한다. 정적 파일만 다른 호스팅에 복사하면 홈 이외의 초기 HTML 생성은 동작하지 않는다.
- Vercel에 `VITE_PUBLIC_ORIGIN=https://실제-쇼핑몰-도메인`, API 서버에 같은 `WEB_CLIENT_URL`을 설정한다. 공개 도메인을 바꾸면 다시 빌드한다. 로컬의 localhost 값이 운영 빌드에 남지 않게 한다.
- 함수의 `SEO_API_ORIGIN`은 선택 사항이다. 기본값은 기존 `vercel.json` API rewrite의 주소를 사용한다. API HTTPS 적용 시 rewrite와 이 값도 실제 주소로 맞춘다.
- `dist/index.html`과 `vercel.json`은 함수 번들에 포함된다. 홈은 정적 파일 우선 규칙에 맞춰 빌드 시 메타정보를 삽입한다.
- 기본 공유 이미지는 기존 배너 사본 `/social-image.jpg`이다. 전용 브랜드 공유 이미지가 정해지면 교체할 수 있다.
- 배포 후 HTML 원본에서 상품 title·canonical·이미지·JSON-LD, 없는 상품 404, 닫힌 custom 404, API 장애 503을 확인한다.
- Google Search Console 및 네이버 서치어드바이저의 사이트 소유권을 인증하고 `/sitemap.xml`을 등록한다. 검색 노출 시점·순위는 코드 설정만으로 보장되지 않는다.

[Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [Vercel 파일 포함](https://vercel.com/kb/guide/how-can-i-use-files-in-serverless-functions), [Vercel rewrite 설정](https://vercel.com/docs/project-configuration/vercel-json).

## 이미지 스토리지 판단: Vercel Blob 유지

Google Cloud Storage도 이미지 스토리지로 사용할 수 있다. 현재는 Blob 업로드·조회가 이미 연결되어 있어 이전 없이 최적화를 적용하는 편이 적절하다. 비용 우위는 실제 저장량·다운로드량·접속 지역을 확인해야 판단할 수 있다.

| 기준 | 현재 Vercel Blob | Google Cloud Storage |
| --- | --- | --- |
| 현재 코드 | 그대로 사용 | 업로드/삭제 인증과 URL 생성 어댑터를 추가해야 함 |
| 공개 이미지 배포 | Blob 공개 URL과 캐시 이용 | 공개 버킷/객체 정책과 캐시 설정, 필요 시 Cloud CDN 구성 |
| 접근 제어·보관 | 단순한 쇼핑몰 이미지 운영에 적합 | IAM·수명주기·스토리지 등급 등 세부 관리 선택지가 많음 |
| 운영 구성 | 기존 Vercel 계정과 토큰 | 별도 GCP 프로젝트·결제·서비스 계정·권한 관리 필요 |
| 사용자 지정 HTTPS 도메인 | 별도 도메인 전달 구성을 검토해야 함 | Cloud Storage 웹사이트 엔드포인트 자체의 HTTPS 제한 때문에 도메인 구성 시 로드밸런서 등 추가 구성 검토 |
| 이미지 리사이징 | 저장만으로 자동 크기 변환되지 않음 | 저장만으로 자동 크기 변환되지 않음 |
| 과금 비교 | 저장/전송/작업량을 사용량 대시보드에서 확인 | 리전·저장등급·전송·작업·CDN/로드밸런서 비용을 함께 확인 |

공식 근거: [Vercel Blob](https://vercel.com/docs/vercel-blob), [GCS 캐싱](https://docs.cloud.google.com/storage/docs/caching), [GCS 공개 웹 호스팅](https://docs.cloud.google.com/storage/docs/hosting-static-website).

## 남은 확인사항

- 저장소 내 기존 사진 총량은 약 604KB였다. 기존 사진을 손실 재압축하지 않았다. 이미 외부 Blob에 올라간 큰 파일의 크기·접속 통계는 이 작업에서 확인하지 못했다.
- 새 업로드부터 압축이 적용된다. 기존 원격 대용량 이미지는 원본을 확보해 관리자에서 새 파일로 업로드/교체해야 한다. 기존 Blob 전체를 자동 변경·삭제하지 않는다.
- 화면 폭별 여러 파생 이미지와 CDN 실시간 변환은 현재 구현하지 않았다. 단일 압축 이미지+지연 로딩 방식이다. 상세 세로 이미지는 가독성 확인 후 나누어 업로드한다.
- 브라우저 업로더는 EXIF 방향을 적용한다. API에 JPEG를 직접 업로드하는 별도 클라이언트는 먼저 회전 정보를 픽셀에 적용해야 한다.
- 외부 GA 실시간 수집, 실제 도메인 검색 수집, Vercel 배포 함수 패키징과 원격 Blob 응답은 운영 연결 후 확인해야 한다.
