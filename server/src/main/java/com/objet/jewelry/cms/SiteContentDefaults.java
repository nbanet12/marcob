package com.objet.jewelry.cms;

public final class SiteContentDefaults {

    private SiteContentDefaults() {
    }

    public static final String HOME = """
            {
              "heroLine1": "Quiet",
              "heroLine2": "objects.",
              "heroLead": "Sculptural jewellery, cast in small batches and finished by hand in Seoul. Each piece is numbered before it leaves the bench.",
              "heroCtaLabel": "Enter the edition",
              "heroImageUrl": "",
              "heroImageUrlMobile": "",
              "heroSlides": [],
              "heroRatio": "auto",
              "heroRatioMobile": "auto",
              "heroMaxHeight": 920,
              "heroMaxHeightMobile": 0,
              "stickyImageA": "",
              "stickyImageAMobile": "",
              "stickyRatioA": "auto",
              "stickyRatioAMobile": "auto",
              "stickyMaxHeightA": 0,
              "stickyMaxHeightAMobile": 420,
              "stickyImageB": "",
              "stickyImageBMobile": "",
              "stickyRatioB": "auto",
              "stickyRatioBMobile": "auto",
              "stickyMaxHeightB": 0,
              "stickyMaxHeightBMobile": 420,
              "stickyImageC": "",
              "stickyImageCMobile": "",
              "stickyRatioC": "auto",
              "stickyRatioCMobile": "auto",
              "stickyMaxHeightC": 0,
              "stickyMaxHeightCMobile": 420,
              "stickyShowcaseC": [],
              "stickyLabelA": "Edition 04 · Lookbook",
              "stickyLabelB": "Archive · Selected",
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
              "footerNewsletterEnabled": false,
              "customPageEnabled": false,
              "navCollectionsEnabled": false,
              "navAtelierEnabled": false,
              "navRecommendEnabled": false,
              "homeAtelierSectionEnabled": false,
              "homeNewVisible": false,
              "categoryVisibility": {
                "Rings": true,
                "Necklaces": true,
                "Earrings": true,
                "Bracelets": true,
                "Objects": true
              },
              "contactEmail": "hello@marcob.studio",
              "hostingProvider": "Vercel (웹), Amazon Web Services (API·DB)",
              "legalName": "뎅 마시 (Den Marshi)",
              "ceoName": "이환",
              "businessAddress": "경기도 양주시 삼숭로 155, 상가동 1층 4호(삼숭동, 1필지)",
              "businessPhone": "010-2970-7981",
              "businessNumber": "222-11-93177",
              "mailOrderNumber": "2026-경기양주-2948",
              "mailOrderOffice": "",
              "asPhone": "010-2970-7981",
              "footerCols": [
                { "h": "Shop", "items": ["Shop", "Collections", "Recommend"] },
                { "h": "Atelier", "items": ["Story", "Care", "Visit"] },
                { "h": "House", "items": ["Shipping & returns", "Terms", "Privacy", "Contact"] }
              ]
            }
            """;

    public static final String APPEARANCE = """
            {
              "bgColor": "#F5EFE0", "accentColor": "#1A1A1A",
              "mutedColor": "#928F87", "secondaryMutedColor": "#B0ADA6",
              "baseScale": 100, "displayScale": 100, "metaScale": 100,
              "revealMotion": true, "shopCols": 3, "gridLayout": "aligned",
              "navTone": "transparent", "lineWeight": 30, "grainIntensity": 70,
              "pagePadding": 60, "stylePreset": null,
              "heroBgTop": "#F5EFE0", "heroBgBottom": "#E8E2D4",
              "heroTitleColor": "#1A1A1A", "heroItalicColor": "#5C5A55",
              "heroLeadColor": "#3A3936", "heroHeadlineVisible": true,
              "homeFeaturedVisible": false, "homeCategoriesVisible": false,
              "productCardMode": "tone", "productCardBg": "#F5EFE0", "liveImages": false,
              "savedMainStyle": null
            }
            """;

    public static final String SILVER = """
            {
              "eyebrow": "Silver",
              "headline": "은에 대하여",
              "headlineItalic": "소개",
              "lead": "",
              "body": "",
              "detailTitle": "",
              "detailBody": "",
              "history": [
                { "year": "", "title": "", "body": "" },
                { "year": "", "title": "", "body": "" }
              ]
            }
            """;

    public static String forId(String id) {
        return switch (id) {
            case "home" -> HOME;
            case "story" -> STORY;
            case "silver" -> SILVER;
            case "settings" -> SETTINGS;
            case "appearance" -> APPEARANCE;
            default -> "{}";
        };
    }
}
