package com.objet.jewelry.model;

import com.objet.jewelry.catalog.CollectionHighlight;
import com.objet.jewelry.catalog.CollectionMood;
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
        List<String> products,
        String tagline,
        String note,
        String focus,
        List<CollectionHighlight> highlights,
        List<CollectionMood> mood
) {}
