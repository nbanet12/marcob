package com.objet.jewelry.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.objet.jewelry.config.SupabaseProperties;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class SupabaseAuthClient {

    private final SupabaseProperties props;
    private final RestClient adminClient;
    private final RestClient publicClient;

    public SupabaseAuthClient(SupabaseProperties props) {
        this.props = props;
        String base = props.authBase();
        this.adminClient = RestClient.builder()
                .baseUrl(base)
                .defaultHeader("apikey", props.serviceKey())
                .defaultHeader("Authorization", "Bearer " + props.serviceKey())
                .build();
        this.publicClient = RestClient.builder()
                .baseUrl(base)
                .defaultHeader("apikey", props.anonKey())
                .defaultHeader("Authorization", "Bearer " + props.anonKey())
                .build();
    }

    public record CreatedAuthUser(UUID id, String email) {
    }

    public record TokenPair(String accessToken) {
    }

    public record RemoteAuthUser(UUID id, String email, String name) {
    }

    public CreatedAuthUser adminCreateUser(String email, String password, String name) {
        try {
            JsonNode body = adminClient.post()
                    .uri("/admin/users")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "email", email,
                            "password", password,
                            "email_confirm", true,
                            "user_metadata", Map.of("name", name)
                    ))
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new AuthException(
                                org.springframework.http.HttpStatus.BAD_REQUEST,
                                "Supabase 회원 생성에 실패했습니다."
                        );
                    })
                    .body(JsonNode.class);

            if (body == null || !body.has("id")) {
                throw new AuthException(org.springframework.http.HttpStatus.BAD_GATEWAY, "Supabase 응답이 올바르지 않습니다.");
            }
            return new CreatedAuthUser(UUID.fromString(body.get("id").asText()), email);
        } catch (RestClientResponseException ex) {
            throw mapSupabaseError(ex, "회원가입에 실패했습니다.");
        }
    }

    public TokenPair signIn(String email, String password) {
        try {
            JsonNode body = publicClient.post()
                    .uri("/token?grant_type=password")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("email", email, "password", password))
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new AuthException(
                                org.springframework.http.HttpStatus.UNAUTHORIZED,
                                "이메일 또는 비밀번호가 올바르지 않습니다."
                        );
                    })
                    .body(JsonNode.class);

            if (body == null || !body.has("access_token")) {
                throw new AuthException(org.springframework.http.HttpStatus.BAD_GATEWAY, "Supabase 토큰 응답이 올바르지 않습니다.");
            }
            return new TokenPair(body.get("access_token").asText());
        } catch (RestClientResponseException ex) {
            throw mapSupabaseError(ex, "로그인에 실패했습니다.");
        }
    }

    public RemoteAuthUser getUser(String accessToken) {
        try {
            JsonNode body = publicClient.get()
                    .uri("/user")
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new AuthException(org.springframework.http.HttpStatus.UNAUTHORIZED, "세션이 만료되었습니다.");
                    })
                    .body(JsonNode.class);

            if (body == null || !body.has("id")) {
                throw new AuthException(org.springframework.http.HttpStatus.UNAUTHORIZED, "유효하지 않은 세션입니다.");
            }
            String email = body.has("email") ? body.get("email").asText() : "";
            String name = "";
            JsonNode meta = body.path("user_metadata");
            if (meta.isObject()) {
                if (meta.hasNonNull("name") && !meta.get("name").asText("").isBlank()) {
                    name = meta.get("name").asText();
                } else if (meta.hasNonNull("full_name") && !meta.get("full_name").asText("").isBlank()) {
                    name = meta.get("full_name").asText();
                } else if (meta.hasNonNull("nickname") && !meta.get("nickname").asText("").isBlank()) {
                    name = meta.get("nickname").asText();
                }
            }
            return new RemoteAuthUser(UUID.fromString(body.get("id").asText()), email, name);
        } catch (RestClientResponseException ex) {
            throw mapSupabaseError(ex, "세션 확인에 실패했습니다.");
        }
    }

    public void adminUpdatePassword(UUID userId, String password) {
        try {
            adminClient.put()
                    .uri("/admin/users/{id}", userId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("password", password))
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new AuthException(
                                org.springframework.http.HttpStatus.BAD_GATEWAY,
                                "비밀번호를 변경하지 못했습니다."
                        );
                    })
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            throw mapSupabaseError(ex, "비밀번호를 변경하지 못했습니다.");
        }
    }

    public void adminDeleteUser(UUID userId) {
        try {
            adminClient.delete()
                    .uri("/admin/users/{id}", userId)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new AuthException(
                                org.springframework.http.HttpStatus.BAD_GATEWAY,
                                "계정 인증 정보를 삭제하지 못했습니다."
                        );
                    })
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            throw mapSupabaseError(ex, "계정 인증 정보를 삭제하지 못했습니다.");
        }
    }

    private AuthException mapSupabaseError(RestClientResponseException ex, String fallback) {
        String message = fallback;
        try {
            JsonNode err = ex.getResponseBodyAs(JsonNode.class);
            if (err != null && err.has("msg")) {
                message = err.get("msg").asText();
            } else if (err != null && err.has("message")) {
                message = err.get("message").asText();
            }
        } catch (Exception ignored) {
            // keep fallback
        }
        var status = org.springframework.http.HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) {
            status = org.springframework.http.HttpStatus.BAD_GATEWAY;
        }
        if (status == org.springframework.http.HttpStatus.BAD_REQUEST
                && message.toLowerCase().contains("already")) {
            message = "이미 가입된 이메일입니다.";
        }
        return new AuthException(status, message);
    }
}
