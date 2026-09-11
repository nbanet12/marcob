package com.objet.jewelry.catalog;

/** 전자상거래 상품정보제공고시(귀금속) 기본 문구. 어드민이 비우면 이 값을 쓴다. */
public final class ProductDisclosure {

    public static final String DEFAULT_WEIGHT = "수작업 소량 제작으로 피스별 상이, 문의";
    public static final String DEFAULT_MANUFACTURER = "Atelier Marcob., Seoul";
    public static final String DEFAULT_ORIGIN = "대한민국";
    public static final String DEFAULT_WEAR =
            "금속 알레르기·화학물질·수분에 장시간 노출을 피하고, 취침·운동 시 착용을 권장하지 않습니다.";
    public static final String DEFAULT_GRADE = "해당 없음";
    public static final String DEFAULT_WARRANTY = "별도 보증서 미동봉. 주문 내역과 케어 정책으로 보증합니다.";
    public static final String DEFAULT_QUALITY = "구매일로부터 24개월, 무상 재폴리싱 1회";

    private ProductDisclosure() {
    }

    public static String orDefault(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return value.trim();
    }
}
