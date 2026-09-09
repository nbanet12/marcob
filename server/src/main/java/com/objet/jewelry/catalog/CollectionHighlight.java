package com.objet.jewelry.catalog;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class CollectionHighlight {

    private String n;
    private String h;
    private String body;

    public CollectionHighlight() {
    }

    public CollectionHighlight(String n, String h, String body) {
        this.n = n;
        this.h = h;
        this.body = body;
    }

    public String getN() {
        return n;
    }

    public void setN(String n) {
        this.n = n;
    }

    public String getH() {
        return h;
    }

    public void setH(String h) {
        this.h = h;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }
}
