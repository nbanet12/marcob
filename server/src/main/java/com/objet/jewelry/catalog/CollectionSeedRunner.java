package com.objet.jewelry.catalog;

import com.objet.jewelry.model.CollectionEntry;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds the {@code collections} / {@code collection_products} tables from
 * {@link CatalogSeedData#collections()} on first boot, when the collections
 * table is empty. Runs after {@link CatalogSeedRunner} so product rows exist.
 */
@Component
@Profile("!prod")
@Order(20)
public class CollectionSeedRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CollectionSeedRunner.class);

    private final CollectionRepository collections;
    private final CollectionProductRepository collectionProducts;

    public CollectionSeedRunner(CollectionRepository collections, CollectionProductRepository collectionProducts) {
        this.collections = collections;
        this.collectionProducts = collectionProducts;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (collections.count() > 0) {
            return;
        }
        List<CollectionEntry> seed = CatalogSeedData.collections();
        List<CollectionEntity> entities = new ArrayList<>();
        List<CollectionProductEntity> links = new ArrayList<>();

        int order = 0;
        for (CollectionEntry entry : seed) {
            CollectionEntity entity = CollectionEntity.create(entry.id());
            entity.setN(entry.n());
            entity.setYear(entry.year());
            entity.setSeason(entry.season());
            entity.setTitle(entry.title());
            entity.setPieces(entry.pieces());
            entity.setTone(entry.tone());
            entity.setKind(entry.kind());
            entity.setPalette(entry.palette());
            entity.setStatus(entry.status());
            entity.setSub(entry.sub());
            entity.setTagline(entry.tagline());
            entity.setNote(entry.note());
            entity.setFocus(entry.focus());
            entity.setHighlights(entry.highlights() == null ? List.of() : entry.highlights());
            entity.setMood(entry.mood() == null ? List.of() : entry.mood());
            entity.setSortOrder(order);
            entity.setVisible(true);
            entities.add(entity);

            List<String> productIds = entry.products();
            for (int i = 0; i < productIds.size(); i++) {
                links.add(new CollectionProductEntity(entry.id(), productIds.get(i), i));
            }
            order++;
        }

        collections.saveAll(entities);
        collectionProducts.saveAll(links);
        log.info("Seeded {} collections into database", entities.size());
    }
}
