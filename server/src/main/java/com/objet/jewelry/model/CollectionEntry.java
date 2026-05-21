package com.objet.jewelry.model;

import java.util.List;

public record CollectionEntry(
        String id,
        String n,
        String year,
        String season,
        String title,
        int pieces,
        String tone,
        String kind,
        List<String> palette,
        String status,
        String sub,
        List<String> products
) {}
