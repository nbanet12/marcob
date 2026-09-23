-- MySQL 8+, run if ddl-auto will not drop NOT NULL on existing carts/orders.
-- Guest carts and guest orders store identity in guest_key instead of user_id.
ALTER TABLE cart_items
    ADD COLUMN guest_key VARCHAR(64) NULL;
ALTER TABLE orders
    ADD COLUMN guest_key VARCHAR(64) NULL;

-- Keep the existing user_id column type; only drop NOT NULL.
-- Example if user_id is CHAR(36):
ALTER TABLE cart_items MODIFY user_id CHAR(36) NULL;
ALTER TABLE orders MODIFY user_id CHAR(36) NULL;

ALTER TABLE cart_items
    ADD CONSTRAINT uk_cart_guest_selection UNIQUE (guest_key, product_id, selection_key);
