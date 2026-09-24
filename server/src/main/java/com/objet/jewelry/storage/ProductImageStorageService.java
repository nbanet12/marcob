package com.objet.jewelry.storage;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.objet.jewelry.config.BlobProperties;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductImageStorageService {

    private static final String BLOB_API = "https://blob.vercel-storage.com";

    private final BlobProperties blob;
    private final RestClient http;
    private final ObjectMapper json;

    public ProductImageStorageService(BlobProperties blob, ObjectMapper json) {
        this.blob = blob;
        this.json = json;
        this.http = RestClient.builder().baseUrl(BLOB_API).build();
    }

    public String uploadContentImage(String slot, MultipartFile file) {
        String safeSlot = slot == null ? "misc" : slot.replaceAll("[^a-zA-Z0-9_-]", "");
        if (safeSlot.isBlank()) {
            safeSlot = "misc";
        }
        return putBlob(file, "content/" + safeSlot + "/", "gallery");
    }

    public String uploadProductImage(String productId, MultipartFile file, String role) {
        return putBlob(file, "products/" + productId + "/", role);
    }

    private String putBlob(MultipartFile file, String prefix, String role) {
        if (!blob.configured()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "BLOB_READ_WRITE_TOKEN 이 없습니다. Vercel Blob 토큰을 서버 .env에 넣으세요."
            );
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미지 파일이 필요합니다.");
        }
        try {
            ImageOptimizer.Result optimized = ImageOptimizer.optimize(file.getBytes(), role);
            String contentType = optimized.contentType();
            String pathname = prefix + UUID.randomUUID() + optimized.extension();
            String uri = "/?pathname=" + URLEncoder.encode(pathname, StandardCharsets.UTF_8);
            String body = http.put()
                    .uri(uri)
                    .header("Authorization", "Bearer " + blob.readWriteToken())
                    .header("x-api-version", "12")
                    .header("x-content-type", contentType)
                    .header("x-add-random-suffix", "1")
                    .header("x-vercel-blob-access", "public")
                    .header("x-cache-control-max-age", "31536000")
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(optimized.bytes())
                    .retrieve()
                    .body(String.class);
            JsonNode node = json.readTree(body == null ? "{}" : body);
            String url = node.path("url").asText("");
            if (url.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Vercel Blob 응답에 url이 없습니다.");
            }
            return url;
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (RestClientResponseException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Vercel Blob 업로드 실패 (" + ex.getStatusCode().value() + ")"
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Vercel Blob 업로드 실패: " + ex.getMessage());
        }
    }

    public void deleteByPublicUrl(String publicUrl) {
        if (publicUrl == null || publicUrl.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "삭제할 이미지 주소가 올바르지 않습니다.");
        }
        if (!blob.configured() || !publicUrl.contains("blob.vercel-storage.com")) {
            return;
        }
        try {
            http.post()
                    .uri("/delete")
                    .header("Authorization", "Bearer " + blob.readWriteToken())
                    .header("x-api-version", "12")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("urls", new String[] {publicUrl}))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 404) {
                return;
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "이미지 삭제에 실패했습니다.");
        }
    }

    private static String extension(String contentType) {
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };
    }
}
