package com.objet.jewelry.service;

import com.objet.jewelry.model.CollectionEntry;
import com.objet.jewelry.model.Product;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private final List<Product> products;
    private final List<CollectionEntry> collections;
    private final Map<String, Product> productsById;
    private final Map<String, CollectionEntry> collectionsById;

    public CatalogService() {
        this.products = List.of(
                product("halo-narrow", "Halo, narrow", "OBJ-R-014", 1_240_000, "bone", "ring", "Rings", "14k yellow gold", "Edition 04", true, "8", "9", "10", "11", "12", "13", "14"),
                product("drop-oblong", "Drop, oblong", "OBJ-E-002", 480_000, "ink", "earring", "Earrings", "Sterling 925", "Edition 03", null, "Pair"),
                product("anchor-chain", "Anchor chain", "OBJ-N-008", 2_180_000, "stone", "chain", "Necklaces", "14k yellow gold", "Edition 04", null, "42 cm", "45 cm", "48 cm"),
                product("vessel-cuff", "Vessel cuff", "OBJ-B-021", 690_000, "warm", "cuff", "Bracelets", "Brass, gold-plated", "Edition 04", true, "S", "M", "L"),
                product("talisman-small", "Talisman, small", "OBJ-P-006", 1_840_000, "blush", "pendant", "Necklaces", "18k yellow gold", "Edition 03", null, "One"),
                product("vellum-signet", "Vellum signet", "OBJ-R-019", 1_520_000, "bone", "ring", "Rings", "14k yellow gold", "Edition 04", null, "9", "10", "11", "12"),
                product("hour-ii", "Hour, II", "OBJ-O-003", 3_250_000, "ash", "bag", "Objects", "Solid bronze", "Edition 02", null, "One"),
                product("comma-stud", "Comma stud", "OBJ-E-011", 320_000, "stone", "earring", "Earrings", "Sterling 925", "Edition 04", null, "Pair"),
                product("bone-broad", "Bone, broad", "OBJ-R-022", 980_000, "warm", "ring", "Rings", "Sterling 925", "Edition 03", null, "9", "10", "11", "12", "13"),
                product("marin-mid", "Marin, mid", "OBJ-N-015", 1_680_000, "ink", "chain", "Necklaces", "14k yellow gold", "Edition 04", null, "45 cm", "50 cm"),
                product("vessel-wide", "Vessel, wide", "OBJ-B-024", 880_000, "blush", "cuff", "Bracelets", "Brass, gold-plated", "Edition 03", null, "S", "M", "L"),
                product("iris-pendant", "Iris pendant", "OBJ-P-009", 1_140_000, "bone", "pendant", "Necklaces", "14k yellow gold", "Edition 04", null, "One")
        );

        this.collections = List.of(
                collection("fw26", "10", "26", "FW", "Quiet objects", 12, "bone", "ring", List.of("#ebe5d8", "#c4a472", "#0c0b09"), "current",
                        "A study in restraint. Twelve sculptural pieces, hand-finished in solid gold and matte silver.",
                        "halo-narrow", "vellum-signet", "vessel-cuff", "anchor-chain", "iris-pendant", "comma-stud"),
                collection("ss26", "09", "26", "SS", "Object II", 12, "stone", "cuff", List.of("#c9c3b8", "#a8a195", "#1d1b17"), null,
                        "Smaller volumes, lighter tones. Brass cast from drawings made by the bench, in winter.",
                        "vessel-cuff", "vessel-wide", "marin-mid", "comma-stud"),
                collection("fw25", "08", "25", "FW", "Bone", 10, "bone", "pendant", List.of("#ebe6db", "#c2b8a5", "#8c8479"), null,
                        "Sculptural pendants and signets, drawn from the shape of bone, river-worn.",
                        "vellum-signet", "talisman-small", "iris-pendant", "bone-broad"),
                collection("ss25", "07", "25", "SS", "Marin", 12, "blush", "chain", List.of("#e3d4c9", "#b89a8a", "#6b2a24"), null,
                        "A salt collection. Anchor chains, drift rings, and one wide cuff in oxidised silver.",
                        "anchor-chain", "marin-mid", "halo-narrow", "bone-broad"),
                collection("fw24", "06", "24", "FW", "Halo", 12, "warm", "ring", List.of("#e0d3bd", "#b89968", "#3a2e1d"), null,
                        "The Halo series begins. A narrow band, a wide band, a signet — all in solid gold.",
                        "halo-narrow", "vellum-signet", "bone-broad", "vessel-cuff"),
                collection("ss24", "05", "24", "SS", "Sand & stone", 10, "ash", "bag", List.of("#d4ccbe", "#afa493", "#5c554a"), null,
                        "A first edition of objects. Solid bronze hours, paper-weights, small things for the desk.",
                        "hour-ii", "vessel-wide", "iris-pendant"),
                collection("fw23", "04", "23", "FW", "Carbon", 11, "ink", "earring", List.of("#1d1b17", "#5c554a", "#d9d1bf"), null,
                        "Oxidised silver. The atelier's first dark edition — earrings and a single, long chain.",
                        "drop-oblong", "comma-stud", "marin-mid"),
                collection("ss23", "03", "23", "SS", "Light study", 9, "warm", "pendant", List.of("#f3efe7", "#b89968", "#5c554a"), null,
                        "On the patina of gold. Nine pieces, brushed by hand, photographed in the morning.",
                        "talisman-small", "iris-pendant", "halo-narrow"),
                collection("fw22", "02", "22", "FW", "Vessel", 10, "ink", "cuff", List.of("#0c0b09", "#5c554a", "#b89968"), null,
                        "The Vessel cuff is introduced. Brass first, gold-plated by hand at the bench.",
                        "vessel-cuff", "vessel-wide", "anchor-chain"),
                collection("ss22", "01", "22", "SS", "Quiet I", 8, "bone", "ring", List.of("#f3efe7", "#ebe6db", "#5c554a"), "archive",
                        "The first edition. Sold from a typed list, by post. Eight pieces, since archived.",
                        "halo-narrow", "vellum-signet", "iris-pendant")
        );

        this.productsById = products.stream().collect(Collectors.toUnmodifiableMap(Product::id, Function.identity()));
        this.collectionsById = collections.stream().collect(Collectors.toUnmodifiableMap(CollectionEntry::id, Function.identity()));
    }

    public List<Product> findAllProducts() {
        return products;
    }

    public Product findProduct(String id) {
        return Optional.ofNullable(productsById.get(id))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + id));
    }

    public List<CollectionEntry> findAllCollections() {
        return collections;
    }

    public CollectionEntry findCollection(String id) {
        return Optional.ofNullable(collectionsById.get(id))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found: " + id));
    }

    private static Product product(
            String id, String name, String ref, long price, String tone, String kind, String cat,
            String mat, String edition, Boolean stockNew, String... sizes
    ) {
        return new Product(id, name, ref, price, tone, kind, cat, mat, edition, stockNew, List.of(sizes));
    }

    private static CollectionEntry collection(
            String id, String n, String year, String season, String title, int pieces,
            String tone, String kind, List<String> palette, String status, String sub, String... productIds
    ) {
        return new CollectionEntry(id, n, year, season, title, pieces, tone, kind, palette, status, sub, List.of(productIds));
    }
}
