package com.objet.jewelry.catalog;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class CollectionMood {

    private String cap;
    private String tone;
    private String kind;
    private String ratio;

    public CollectionMood() {
    }

    public CollectionMood(String cap, String tone, String kind, String ratio) {
        this.cap = cap;
        this.tone = tone;
        this.kind = kind;
        this.ratio = ratio;
    }

    public String getCap() {
        return cap;
    }

    public void setCap(String cap) {
        this.cap = cap;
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

    public String getRatio() {
        return ratio;
    }

    public void setRatio(String ratio) {
        this.ratio = ratio;
    }
}
