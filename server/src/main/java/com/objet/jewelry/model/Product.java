package com.objet.jewelry.model;

import java.util.List;

public record Product(
        String id,
        String name,
        String ref,
        long price,
        String tone,
        String kind,
        String cat,
        String mat,
        String edition,
        Boolean stockNew,
        List<String> sizes
) {}
