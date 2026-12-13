package com.objet.jewelry.storage;

import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.stream.MemoryCacheImageInputStream;
import javax.imageio.stream.MemoryCacheImageOutputStream;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** Bounds decoded size and strips metadata from JPEG/PNG uploads. WebP is optimized by the uploader. */
public final class ImageOptimizer {
    public record Result(byte[] bytes, String contentType, String extension) {}
    private static final long MAX_PIXELS = 50_000_000L;
    private ImageOptimizer() {}

    public static Result optimize(byte[] bytes, String role) {
        if (bytes.length == 0 || bytes.length > 10 * 1024 * 1024) throw invalid("이미지는 10MB 이하여야 합니다.");
        if (bytes.length >= 30 && ascii(bytes, 0, 4).equals("RIFF") && ascii(bytes, 8, 4).equals("WEBP")) {
            validateWebp(bytes);
            return new Result(bytes, "image/webp", ".webp");
        }
        try (var input = new MemoryCacheImageInputStream(new java.io.ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw invalid("JPG, PNG, WebP 이미지 파일만 업로드할 수 있습니다.");
            var reader = readers.next();
            try {
                var format = reader.getFormatName().toLowerCase(java.util.Locale.ROOT);
                if (!format.equals("jpeg") && !format.equals("png")) throw invalid("JPG, PNG, WebP 이미지를 사용해 주세요.");
                reader.setInput(input);
                int width = reader.getWidth(0), height = reader.getHeight(0);
                checkDimensions(width, height);
                boolean detail = "detail".equals(role);
                boolean card = "card".equals(role);
                double maxWidth = detail ? 1800.0 : card ? 960.0 : 2400.0;
                double maxHeight = detail ? 12000.0 : card ? 960.0 : 2400.0;
                double scale = Math.min(1, Math.min(maxWidth / width, maxHeight / height));
                var source = reader.read(0);
                boolean alpha = source.getColorModel().hasAlpha();
                var target = new BufferedImage(Math.max(1, (int) Math.round(width * scale)),
                        Math.max(1, (int) Math.round(height * scale)), alpha ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
                var graphics = target.createGraphics();
                try {
                    graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                    graphics.drawImage(source, 0, 0, target.getWidth(), target.getHeight(), null);
                } finally { graphics.dispose(); }
                var output = new ByteArrayOutputStream();
                String outFormat = alpha ? "png" : "jpeg";
                var writer = ImageIO.getImageWritersByFormatName(outFormat).next();
                try (var stream = new MemoryCacheImageOutputStream(output)) {
                    writer.setOutput(stream);
                    var params = writer.getDefaultWriteParam();
                    if (!alpha) {
                        params.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                        params.setCompressionQuality(0.85f);
                    }
                    writer.write(null, new javax.imageio.IIOImage(target, null, null), params);
                } finally { writer.dispose(); }
                if (output.size() > 10 * 1024 * 1024) throw invalid("상세 이미지를 여러 장으로 나누어 업로드해 주세요.");
                return new Result(output.toByteArray(), alpha ? "image/png" : "image/jpeg", alpha ? ".png" : ".jpg");
            } finally { reader.dispose(); }
        } catch (IOException | IllegalArgumentException ex) { throw invalid("손상된 이미지 파일입니다."); }
    }

    private static void validateWebp(byte[] bytes) {
        long size = Integer.toUnsignedLong(ByteBuffer.wrap(bytes, 4, 4).order(ByteOrder.LITTLE_ENDIAN).getInt());
        if (size + 8 != bytes.length) throw invalid("손상된 WebP 파일입니다.");
        String chunk = ascii(bytes, 12, 4);
        int width, height;
        if (chunk.equals("VP8X")) {
            if ((bytes[20] & 2) != 0) throw invalid("움직이는 이미지 대신 정지 이미지를 사용해 주세요.");
            width = little24(bytes, 24) + 1; height = little24(bytes, 27) + 1;
        } else if (chunk.equals("VP8L") && bytes[20] == 0x2f) {
            int bits = ByteBuffer.wrap(bytes, 21, 4).order(ByteOrder.LITTLE_ENDIAN).getInt();
            width = (bits & 0x3fff) + 1; height = ((bits >>> 14) & 0x3fff) + 1;
        } else if (chunk.equals("VP8 ") && (bytes[23] & 255) == 0x9d && bytes[24] == 1 && bytes[25] == 0x2a) {
            width = ((bytes[26] & 255) | (bytes[27] & 255) << 8) & 0x3fff;
            height = ((bytes[28] & 255) | (bytes[29] & 255) << 8) & 0x3fff;
        } else throw invalid("WebP 형식을 확인해 주세요.");
        checkDimensions(width, height);
        if (width > 2400 || height > 12000) throw invalid("관리자 업로더에서 크기를 줄인 WebP 파일을 사용해 주세요.");
    }

    private static int little24(byte[] bytes, int offset) {
        return (bytes[offset] & 255) | (bytes[offset + 1] & 255) << 8 | (bytes[offset + 2] & 255) << 16;
    }
    private static String ascii(byte[] bytes, int start, int count) { return new String(bytes, start, count, StandardCharsets.US_ASCII); }
    private static void checkDimensions(int width, int height) {
        if (width < 1 || height < 1 || (long) width * height > MAX_PIXELS) throw invalid("이미지는 5,000만 화소 이하여야 합니다.");
    }
    private static ResponseStatusException invalid(String message) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
}
