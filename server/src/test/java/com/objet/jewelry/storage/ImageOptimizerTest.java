package com.objet.jewelry.storage;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.assertj.core.api.Assertions.*;

class ImageOptimizerTest {
    @Test void rejectsNonImagesRegardlessOfDeclaredType() {
        assertThatThrownBy(() -> ImageOptimizer.optimize("<svg onload='alert(1)'/>".getBytes(), "gallery"))
                .isInstanceOf(ResponseStatusException.class);
    }
    @Test void resizesGalleryAndPreservesTransparentBackground() throws Exception {
        var image = new BufferedImage(3000, 1000, BufferedImage.TYPE_INT_ARGB);
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "png", bytes);
        var optimized = ImageOptimizer.optimize(bytes.toByteArray(), "gallery");
        var result = ImageIO.read(new ByteArrayInputStream(optimized.bytes()));
        assertThat(result.getWidth()).isEqualTo(2400);
        assertThat(result.getHeight()).isEqualTo(800);
        assertThat(result.getColorModel().hasAlpha()).isTrue();
        assertThat(optimized.contentType()).isEqualTo("image/png");
    }
    @Test void cardFitsInsideAListingSlot() throws Exception {
        var image = new BufferedImage(2000, 1000, BufferedImage.TYPE_INT_RGB);
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "jpeg", bytes);
        var result = ImageIO.read(new ByteArrayInputStream(ImageOptimizer.optimize(bytes.toByteArray(), "card").bytes()));
        assertThat(result.getWidth()).isEqualTo(960);
        assertThat(result.getHeight()).isEqualTo(480);
    }
    @Test void detailKeepsLongVerticalLayout() throws Exception {
        var image = new BufferedImage(500, 3000, BufferedImage.TYPE_INT_RGB);
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "jpeg", bytes);
        var result = ImageIO.read(new ByteArrayInputStream(ImageOptimizer.optimize(bytes.toByteArray(), "detail").bytes()));
        assertThat(result.getHeight()).isEqualTo(3000);
    }
}
