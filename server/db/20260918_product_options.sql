-- MySQL 8+, run ONCE with API stopped after taking a backup. Apply BEFORE starting the new server.
-- Existing quantity 999 stays finite: enable unlimited explicitly after verifying made-to-order products.
ALTER TABLE product_sizes
    ADD COLUMN additional_price BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN unlimited BOOLEAN NOT NULL DEFAULT FALSE;
CREATE TABLE product_materials (
    product_id VARCHAR(120) NOT NULL,
    sort_order INT NOT NULL,
    label VARCHAR(120) NOT NULL,
    additional_price BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, sort_order),
    CONSTRAINT fk_product_materials_product FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE product_gemstones (
    product_id VARCHAR(120) NOT NULL,
    sort_order INT NOT NULL,
    label VARCHAR(120) NOT NULL,
    additional_price BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, sort_order),
    CONSTRAINT fk_product_gemstones_product FOREIGN KEY (product_id) REFERENCES products(id)
);
ALTER TABLE cart_items
    ADD COLUMN material_label VARCHAR(120) NULL,
    ADD COLUMN gemstone_label VARCHAR(120) NULL,
    ADD COLUMN selection_key VARCHAR(64) NULL;
-- Remove Hibernate's legacy unique index for user/product/size (its generated name varies by installation).
SET @legacy_cart_index = (
    SELECT index_name FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'cart_items' AND non_unique = 0 AND index_name <> 'PRIMARY'
    GROUP BY index_name HAVING GROUP_CONCAT(column_name ORDER BY seq_in_index) = 'user_id,product_id,size_label' LIMIT 1
);
SET @drop_legacy_cart = IF(@legacy_cart_index IS NULL, 'SELECT 1', CONCAT('ALTER TABLE cart_items DROP INDEX `', @legacy_cart_index, '`'));
PREPARE drop_cart_index FROM @drop_legacy_cart;
EXECUTE drop_cart_index;
DEALLOCATE PREPARE drop_cart_index;
-- Legacy rows remain removable and purchasable; NULL keys are populated on the next equivalent add by application code.
ALTER TABLE cart_items ADD CONSTRAINT uk_cart_selection UNIQUE (user_id, product_id, selection_key);
ALTER TABLE order_items
    ADD COLUMN material_label VARCHAR(120) NULL,
    ADD COLUMN gemstone_label VARCHAR(120) NULL,
    ADD COLUMN base_price BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN material_price BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN size_price BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN gemstone_price BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN inventory_reserved BOOLEAN NOT NULL DEFAULT TRUE;
UPDATE order_items SET base_price = unit_price;
