-- Existing products default to engraving off. Skip if Hibernate already added the column.
ALTER TABLE products
  ADD COLUMN engraving_enabled BOOLEAN NOT NULL DEFAULT FALSE;
