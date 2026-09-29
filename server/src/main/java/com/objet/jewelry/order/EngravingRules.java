package com.objet.jewelry.order;

import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class EngravingRules {

    public static final int MAX_LENGTH = 12;
    private static final Pattern ALLOWED = Pattern.compile("^[A-Za-z0-9 .\\-]*$");

    private EngravingRules() {
    }

    public static String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        if (trimmed.length() > MAX_LENGTH) {
            trimmed = trimmed.substring(0, MAX_LENGTH);
        }
        if (!ALLOWED.matcher(trimmed).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "각인은 영문, 숫자, 공백, 하이픈, 마침표만 사용할 수 있습니다."
            );
        }
        return trimmed;
    }

    public static String forProduct(boolean enabled, String value) {
        String normalized = normalize(value);
        if (normalized != null && !enabled) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이 상품은 이니셜을 받지 않습니다.");
        }
        return normalized;
    }
}
