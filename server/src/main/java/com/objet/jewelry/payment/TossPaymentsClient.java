package com.objet.jewelry.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.objet.jewelry.config.TossProperties;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class TossPaymentsClient {

    private static final Logger log = LoggerFactory.getLogger(TossPaymentsClient.class);

    private final TossProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public TossPaymentsClient(TossProperties properties, RestClient.Builder builder, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        String secret = properties.secretKey() == null ? "" : properties.secretKey().trim();
        String basic = Base64.getEncoder().encodeToString((secret + ":").getBytes(StandardCharsets.UTF_8));
        this.restClient = builder
                .baseUrl("https://api.tosspayments.com")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Basic " + basic)
                .build();
    }

    public TossConfirmResponse confirm(String paymentKey, String orderId, long amount) {
        requireConfigured();
        try {
            TossConfirmResponse body = restClient.post()
                    .uri("/v1/payments/confirm")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "paymentKey", paymentKey,
                            "orderId", orderId,
                            "amount", amount
                    ))
                    .retrieve()
                    .body(TossConfirmResponse.class);
            if (body == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "결제 승인 응답이 비어 있습니다.");
            }
            return body;
        } catch (RestClientResponseException ex) {
            String code = tossCode(ex);
            if ("ALREADY_PROCESSED_PAYMENT".equals(code)) {
                return getPayment(paymentKey);
            }
            log.warn("toss confirm failed orderId={} http={} code={} message={}",
                    orderId, ex.getStatusCode().value(), code, tossMessage(ex));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, tossMessage(ex));
        }
    }

    public TossConfirmResponse getPayment(String paymentKey) {
        requireConfigured();
        try {
            TossConfirmResponse body = restClient.get()
                    .uri("/v1/payments/{paymentKey}", paymentKey)
                    .retrieve()
                    .body(TossConfirmResponse.class);
            if (body == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "결제 조회 응답이 비어 있습니다.");
            }
            return body;
        } catch (RestClientResponseException ex) {
            log.warn("toss getPayment failed http={} code={} message={}",
                    ex.getStatusCode().value(), tossCode(ex), tossMessage(ex));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, tossMessage(ex));
        }
    }

    public void cancel(String paymentKey, String reason) {
        requireConfigured();
        try {
            restClient.post()
                    .uri("/v1/payments/{paymentKey}/cancel", paymentKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("cancelReason", reason == null || reason.isBlank() ? "주문 취소" : reason))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            String code = tossCode(ex);
            if ("ALREADY_CANCELED_PAYMENT".equals(code)) {
                return;
            }
            log.warn("toss cancel failed http={} code={} message={}",
                    ex.getStatusCode().value(), code, tossMessage(ex));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, tossMessage(ex));
        }
    }

    private void requireConfigured() {
        if (!properties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "토스 결제 키가 설정되지 않았습니다.");
        }
    }

    private String tossMessage(RestClientResponseException ex) {
        try {
            JsonNode node = objectMapper.readTree(ex.getResponseBodyAsString());
            if (node.hasNonNull("message")) {
                return node.get("message").asText();
            }
        } catch (Exception ignored) {
            /* fall through */
        }
        return "결제 승인에 실패했습니다.";
    }

    private String tossCode(RestClientResponseException ex) {
        try {
            JsonNode node = objectMapper.readTree(ex.getResponseBodyAsString());
            if (node.hasNonNull("code")) {
                return node.get("code").asText();
            }
        } catch (Exception ignored) {
            /* fall through */
        }
        return "";
    }
}
