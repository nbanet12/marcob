package com.objet.jewelry.catalog;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.Generated;
import org.hibernate.generator.EventType;

@Entity
@Table(name = "products")
public class ProductEntity {

    @Id
    @Column(length = 120)
    private String id;

    @Generated(event = EventType.INSERT)
    @Column(nullable = false, unique = true, insertable = false, updatable = false)
    private Long idx;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 32)
    private String ref;

    @Column(nullable = false)
    private long price;

    @Column(nullable = false, length = 20)
    private String tone;

    @Column(nullable = false, length = 20)
    private String kind;

    @Column(nullable = false, length = 40)
    private String cat;

    @Column(nullable = false, length = 255)
    private String mat;

    @Column(nullable = false, length = 40)
    private String edition;

    private Boolean stockNew;

    @Column(nullable = false)
    private boolean visible = true;

    @Column(nullable = false, columnDefinition = "boolean not null default false")
    private boolean adminOnly = false;

    @Column(length = 1024)
    private String imageUrl;

    private Instant publishAt;

    @Column(nullable = false)
    private boolean preOrder = false;

    @Column(nullable = false)
    private boolean showBeforeOpen = false;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean engravingEnabled = false;

    private Instant preOrderStartAt;

    private Instant preOrderEndAt;

    @ElementCollection
    @CollectionTable(name = "product_images", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "sort_order")
    private List<ProductImageEmbeddable> images = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "product_sizes", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "sort_order")
    private List<ProductSizeEmbeddable> sizes = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "product_materials", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "sort_order")
    private List<ProductOptionEmbeddable> materials = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "product_gemstones", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "sort_order")
    private List<ProductOptionEmbeddable> gemstones = new ArrayList<>();

    public List<ProductOptionEmbeddable> getMaterials() { return materials; }
    public void setMaterials(List<ProductOptionEmbeddable> values) { materials = new ArrayList<>(values); }
    public List<ProductOptionEmbeddable> getGemstones() { return gemstones; }
    public void setGemstones(List<ProductOptionEmbeddable> values) { gemstones = new ArrayList<>(values); }

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @Column(name = "weight_note", length = 500)
    private String weightNote;

    @Column(name = "origin_country", length = 120)
    private String originCountry;

    @Column(length = 255)
    private String manufacturer;

    @Column(name = "wear_caution", length = 2000)
    private String wearCaution;

    @Column(name = "gem_grade", length = 120)
    private String gemGrade;

    @Column(name = "warranty_note", length = 500)
    private String warrantyNote;

    @Column(name = "quality_guarantee", length = 500)
    private String qualityGuarantee;

    public ProductEntity() {
    }

    public static ProductEntity create(String id) {
        ProductEntity entity = new ProductEntity();
        entity.setId(id);
        return entity;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Long getIdx() {
        return idx;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRef() {
        return ref;
    }

    public void setRef(String ref) {
        this.ref = ref;
    }

    public long getPrice() {
        return price;
    }

    public void setPrice(long price) {
        this.price = price;
    }

    public String getTone() {
        return tone;
    }

    public void setTone(String tone) {
        this.tone = tone;
    }

    public String getKind() {
        return kind;
    }

    public void setKind(String kind) {
        this.kind = kind;
    }

    public String getCat() {
        return cat;
    }

    public void setCat(String cat) {
        this.cat = cat;
    }

    public String getMat() {
        return mat;
    }

    public void setMat(String mat) {
        this.mat = mat;
    }

    public String getEdition() {
        return edition;
    }

    public void setEdition(String edition) {
        this.edition = edition;
    }

    public Boolean getStockNew() {
        return stockNew;
    }

    public void setStockNew(Boolean stockNew) {
        this.stockNew = stockNew;
    }

    public boolean isVisible() {
        return visible;
    }

    public void setVisible(boolean visible) {
        this.visible = visible;
    }

    public boolean isAdminOnly() {
        return adminOnly;
    }

    public void setAdminOnly(boolean adminOnly) {
        this.adminOnly = adminOnly;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Instant getPublishAt() {
        return publishAt;
    }

    public void setPublishAt(Instant publishAt) {
        this.publishAt = publishAt;
    }

    public boolean isPreOrder() {
        return preOrder;
    }

    public void setPreOrder(boolean preOrder) {
        this.preOrder = preOrder;
    }

    public boolean isShowBeforeOpen() {
        return showBeforeOpen;
    }

    public void setShowBeforeOpen(boolean showBeforeOpen) {
        this.showBeforeOpen = showBeforeOpen;
    }

    public boolean isEngravingEnabled() {
        return engravingEnabled;
    }

    public void setEngravingEnabled(boolean engravingEnabled) {
        this.engravingEnabled = engravingEnabled;
    }

    public Instant getPreOrderStartAt() {
        return preOrderStartAt;
    }

    public void setPreOrderStartAt(Instant preOrderStartAt) {
        this.preOrderStartAt = preOrderStartAt;
    }

    public Instant getPreOrderEndAt() {
        return preOrderEndAt;
    }

    public void setPreOrderEndAt(Instant preOrderEndAt) {
        this.preOrderEndAt = preOrderEndAt;
    }

    public boolean isPreOrderWindowOpen() {
        if (!preOrder || preOrderStartAt == null || preOrderEndAt == null) {
            return false;
        }
        Instant now = Instant.now();
        return !now.isBefore(preOrderStartAt) && !now.isAfter(preOrderEndAt);
    }

    public List<ProductImageEmbeddable> getImages() {
        return images;
    }

    public void setImages(List<ProductImageEmbeddable> images) {
        this.images = images == null ? new ArrayList<>() : new ArrayList<>(images);
    }

    public boolean isPublishedNow() {
        return publishAt == null || !publishAt.isAfter(Instant.now());
    }

    public String primaryImageUrl() {
        for (ProductImageEmbeddable img : images) {
            if (!img.isDetail() && img.getUrl() != null && !img.getUrl().isBlank()) {
                return img.getUrl();
            }
        }
        if (!images.isEmpty() && images.get(0).getUrl() != null && !images.get(0).getUrl().isBlank()) {
            return images.get(0).getUrl();
        }
        return imageUrl;
    }

    public void appendImage(String url, String ratio, String label, String role) {
        appendImage(url, ratio, label, role, null);
    }

    public void appendImage(String url, String ratio, String label, String role, String thumbUrl) {
        ProductImageEmbeddable img = new ProductImageEmbeddable(url, ratio, label, role, thumbUrl);
        if (img.isDetail()) {
            images.add(img);
        } else {
            int insertAt = 0;
            for (int i = 0; i < images.size(); i++) {
                if (images.get(i).isDetail()) {
                    break;
                }
                insertAt = i + 1;
            }
            images.add(insertAt, img);
        }
        imageUrl = primaryImageUrl();
    }

    public void removeImageByUrl(String url) {
        if (url == null || url.isBlank()) {
            return;
        }
        images.removeIf(img -> url.equals(img.getUrl()));
        imageUrl = primaryImageUrl();
    }

    public void upsertImageAt(int slot, String url, String ratio, String label) {
        String role = slot <= 0 ? "gallery" : "detail";
        appendImage(url, ratio, label, role);
    }

    public List<ProductSizeEmbeddable> getSizes() {
        return sizes;
    }

    public void setSizes(List<ProductSizeEmbeddable> sizes) {
        this.sizes = sizes == null ? new ArrayList<>() : new ArrayList<>(sizes);
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void touch() {
        this.updatedAt = Instant.now();
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public String getWeightNote() {
        return weightNote;
    }

    public void setWeightNote(String weightNote) {
        this.weightNote = weightNote;
    }

    public String getOriginCountry() {
        return originCountry;
    }

    public void setOriginCountry(String originCountry) {
        this.originCountry = originCountry;
    }

    public String getManufacturer() {
        return manufacturer;
    }

    public void setManufacturer(String manufacturer) {
        this.manufacturer = manufacturer;
    }

    public String getWearCaution() {
        return wearCaution;
    }

    public void setWearCaution(String wearCaution) {
        this.wearCaution = wearCaution;
    }

    public String getGemGrade() {
        return gemGrade;
    }

    public void setGemGrade(String gemGrade) {
        this.gemGrade = gemGrade;
    }

    public String getWarrantyNote() {
        return warrantyNote;
    }

    public void setWarrantyNote(String warrantyNote) {
        this.warrantyNote = warrantyNote;
    }

    public String getQualityGuarantee() {
        return qualityGuarantee;
    }

    public void setQualityGuarantee(String qualityGuarantee) {
        this.qualityGuarantee = qualityGuarantee;
    }
}
