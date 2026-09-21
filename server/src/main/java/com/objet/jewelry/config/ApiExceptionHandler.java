package com.objet.jewelry.config;

import com.objet.jewelry.auth.AuthException;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(AuthException.class)
    public ResponseEntity<Map<String, String>> handleAuth(AuthException ex) {
        return ResponseEntity.status(ex.getStatus()).body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        var fieldErrors = ex.getBindingResult().getFieldErrors();
        fieldErrors.forEach(fe -> log.warn("Validation failed: {} — {}", fe.getField(), fe.getDefaultMessage()));
        String message = fieldErrors.stream()
                .findFirst()
                .map(fe -> labelField(fe.getField()) + fe.getDefaultMessage())
                .orElse("입력값을 확인해 주세요.");
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }

    private static String labelField(String field) {
        return switch (field) {
            case "name" -> "상품명 ";
            case "email" -> "이메일 ";
            case "password" -> "비밀번호 ";
            case "currentPassword" -> "현재 비밀번호 ";
            case "newPassword" -> "새 비밀번호 ";
            case "agreedTerms" -> "";
            case "agreedPrivacy" -> "";
            case "agreedThirdParty" -> "";
            case "ref" -> "REF ";
            case "mat" -> "재질 ";
            case "edition" -> "에디션 ";
            case "cat" -> "카테고리 ";
            default -> "";
        };
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleStatus(ResponseStatusException ex) {
        String message = ex.getReason() != null ? ex.getReason() : "요청을 처리할 수 없습니다.";
        if (ex.getStatusCode().is5xxServerError()) {
            log.error("API {} {}", ex.getStatusCode().value(), message, ex);
        } else if (ex.getStatusCode().is4xxClientError()) {
            log.warn("API {} {}", ex.getStatusCode().value(), message);
        }
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("error", message));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "ADMIN 권한이 필요합니다."));
    }

    @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
    public ResponseEntity<Map<String, String>> handleMissingResource(Exception ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "요청한 페이지가 없습니다."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneric(Exception ex) {
        log.error("Unhandled API error", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "서버 오류가 발생했습니다."));
    }
}
