package com.objet.jewelry.order;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

public final class CarrierTracking {

    public record Option(String code, String label) {
    }

    public static final List<Option> OPTIONS = List.of(
            new Option("CJ", "CJ대한통운"),
            new Option("HANJIN", "한진택배"),
            new Option("EPOST", "우체국택배"),
            new Option("LOTTE", "롯데택배"),
            new Option("LOGEN", "로젠택배")
    );

    private CarrierTracking() {
    }

    public static String trackingUrl(String carrier, String trackingNumber) {
        if (trackingNumber == null || trackingNumber.isBlank()) {
            return null;
        }
        String invoice = trackingNumber.trim();
        String encoded = URLEncoder.encode(invoice, StandardCharsets.UTF_8);
        return switch (normalize(carrier)) {
            case "CJ" -> "https://trace.cjlogistics.com/next/tracking.html?wblNo=" + encoded;
            case "HANJIN" -> "https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2=" + encoded;
            case "EPOST" -> "https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1=" + encoded;
            case "LOTTE" -> "https://www.lotteglogis.com/home/invitation/inv_tracking?invno=" + encoded;
            case "LOGEN" -> "https://www.ilogen.com/web/personal/trace/" + encoded;
            default -> null;
        };
    }

    public static String label(String carrier) {
        String code = normalize(carrier);
        return OPTIONS.stream()
                .filter(option -> option.code().equals(code))
                .map(Option::label)
                .findFirst()
                .orElse(carrier == null || carrier.isBlank() ? null : carrier.trim());
    }

    static String normalize(String carrier) {
        if (carrier == null) {
            return "";
        }
        String raw = carrier.trim().toUpperCase(Locale.ROOT).replace(" ", "");
        if (raw.contains("CJ") || raw.contains("대한통운")) {
            return "CJ";
        }
        if (raw.contains("HANJIN") || raw.contains("한진")) {
            return "HANJIN";
        }
        if (raw.contains("EPOST") || raw.contains("우체국") || raw.contains("우편")) {
            return "EPOST";
        }
        if (raw.contains("LOTTE") || raw.contains("롯데")) {
            return "LOTTE";
        }
        if (raw.contains("LOGEN") || raw.contains("로젠")) {
            return "LOGEN";
        }
        return raw;
    }
}
