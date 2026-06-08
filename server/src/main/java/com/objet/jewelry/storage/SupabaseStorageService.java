package com.objet.jewelry.storage;

import com.objet.jewelry.config.SupabaseProperties;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SupabaseStorageService {

    public static final String BUCKET = "product-images";

    private final SupabaseProperties props;
    private final RestClient storageClient;

    public SupabaseStorageService(SupabaseProperties props) {
        this.props = props;
        this.storageClient = RestClient.builder()
                .baseUrl(props.storageBase())
                .defaultHeader("apikey", props.serviceKey())
                .defaultHeader("Authorization", "Bearer " + props.serviceKey())
                .build();
    }

    public String uploadProductImage(String productId, MultipartFile file) {
        if (props.url() == null || props.url().isBlank() || props.serviceKey() == null || props.serviceKey().isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Supabase Storage가 설정되지 않았습니다.");
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미지 파일이 필요합니다.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미지 파일만 업로드할 수 있습니다.");
        }

        String ext = extension(contentType);
        String objectPath = productId + "/" + UUID.randomUUID() + ext;

        try {
            storageClient.post()
                    .uri("/object/{bucket}/{path}", BUCKET, objectPath)
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(file.getBytes())
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            String detail = ex.getResponseBodyAsString();
            if (detail != null && detail.length() > 200) {
                detail = detail.substring(0, 200) + "…";
            }
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Supabase Storage 업로드 실패 (" + ex.getStatusCode().value() + "): "
                            + (detail == null || detail.isBlank() ? ex.getMessage() : detail)
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Supabase Storage 업로드 실패: " + ex.getMessage());
        }

        return props.publicObjectUrl(BUCKET, objectPath);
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
