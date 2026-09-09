package com.objet.jewelry.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "collections")
public class CollectionEntity {

    @Id
    @Column(length = 60)
    private String id;

    @Column(length = 10)
    private String n;

    @Column(name = "collection_year", length = 10)
    private String year;

    @Column(length = 10)
    private String season;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private int pieces = 0;

    @Column(length = 20)
    private String tone;

    @Column(length = 20)
    private String kind;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "palette")
    private List<String> palette = new ArrayList<>();

    @Column(length = 20)
    private String status;

    @Column(length = 1024)
    private String sub;

    @Column(length = 255)
    private String tagline;

    @Column(length = 2048)
    private String note;

    @Column(length = 255)
    private String focus;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "highlights")
    private List<CollectionHighlight> highlights = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "mood")
    private List<CollectionMood> mood = new ArrayList<>();

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @Column(nullable = false)
    private boolean visible = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected CollectionEntity() {
    }

    public static CollectionEntity create(String id) {
        CollectionEntity entity = new CollectionEntity();
        entity.id = id;
        return entity;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getN() {
        return n;
    }

    public void setN(String n) {
        this.n = n;
    }

    public String getYear() {
        return year;
    }

    public void setYear(String year) {
        this.year = year;
    }

    public String getSeason() {
        return season;
    }

    public void setSeason(String season) {
        this.season = season;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public int getPieces() {
        return pieces;
    }

    public void setPieces(int pieces) {
        this.pieces = pieces;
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

    public List<String> getPalette() {
        return palette;
    }

    public void setPalette(List<String> palette) {
        this.palette = palette == null ? new ArrayList<>() : new ArrayList<>(palette);
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getSub() {
        return sub;
    }

    public void setSub(String sub) {
        this.sub = sub;
    }

    public String getTagline() {
        return tagline;
    }

    public void setTagline(String tagline) {
        this.tagline = tagline;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public String getFocus() {
        return focus;
    }

    public void setFocus(String focus) {
        this.focus = focus;
    }

    public List<CollectionHighlight> getHighlights() {
        return highlights;
    }

    public void setHighlights(List<CollectionHighlight> highlights) {
        this.highlights = highlights == null ? new ArrayList<>() : new ArrayList<>(highlights);
    }

    public List<CollectionMood> getMood() {
        return mood;
    }

    public void setMood(List<CollectionMood> mood) {
        this.mood = mood == null ? new ArrayList<>() : new ArrayList<>(mood);
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public boolean isVisible() {
        return visible;
    }

    public void setVisible(boolean visible) {
        this.visible = visible;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void touch() {
        this.updatedAt = Instant.now();
    }
}
