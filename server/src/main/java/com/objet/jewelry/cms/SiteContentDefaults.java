package com.objet.jewelry.cms;

public final class SiteContentDefaults {

    private SiteContentDefaults() {
    }

    public static final String HOME = """
            {
              "heroLine1": "Quiet",
              "heroLine2": "objects.",
              "heroLead": "Sculptural jewellery, cast in small batches and finished by hand in Seoul. Each piece is numbered before it leaves the bench.",
              "featuredProductIds": ["halo-narrow", "drop-oblong", "anchor-chain", "vessel-cuff", "talisman-small"],
              "stickyShowcaseA": ["halo-narrow", "drop-oblong", "anchor-chain", "vessel-cuff", "talisman-small"],
              "stickyShowcaseB": ["vellum-signet", "hour-ii", "comma-stud", "bone-broad", "marin-mid"],
              "marqueeItems": [
                "Edition 10 — Quiet objects",
                "Hand-finished in Seoul",
                "14k gold · brushed silver",
                "Numbered before dispatch",
                "Small batches of twelve"
              ],
              "journalPreviewCount": 3
            }
            """;

    public static final String STORY = """
            {
              "eyebrow": "The atelier",
              "headline": "A house of",
              "headlineItalic": "quiet objects.",
              "lead": "Marcob. began at a bench in Seoul in 2018 — a typed list of eight rings, sent by post. The studio still works in small editions, hand-finishing every piece before it leaves.",
              "chronology": [
                { "year": "2018", "title": "Bench in Seoul", "body": "First pieces cast from wax drawings. Orders by letter." },
                { "year": "2020", "title": "Edition system", "body": "Seasonal editions introduced — twelve pieces, numbered." },
                { "year": "2022", "title": "Quiet I", "body": "First named edition. Eight pieces, since archived." },
                { "year": "2026", "title": "Edition 10", "body": "Quiet objects — the current season." }
              ],
              "visitHeadline": "Visit by appointment",
              "visitBody": "The atelier is open on Thursdays and Fridays, 11:00–17:00. Write to book a visit.",
              "visitEmail": "atelier@marcob.studio"
            }
            """;

    public static final String SETTINGS = """
            {
              "siteName": "Marcob.",
              "bagEnabled": true,
              "reservationEnabled": true,
              "footerNewsletterEnabled": true,
              "contactEmail": "hello@marcob.studio",
              "footerCols": [
                { "h": "Shop", "items": ["New edition", "Rings", "Necklaces", "Earrings", "Objects", "Archive"] },
                { "h": "Atelier", "items": ["The studio", "Casting", "Care guide", "Engraving", "Repairs"] },
                { "h": "House", "items": ["Journal", "Stockists", "Press", "Contact", "@marcob.studio"] }
              ]
            }
            """;

    public static String forId(String id) {
        return switch (id) {
            case "home" -> HOME;
            case "story" -> STORY;
            case "settings" -> SETTINGS;
            default -> "{}";
        };
    }
}
