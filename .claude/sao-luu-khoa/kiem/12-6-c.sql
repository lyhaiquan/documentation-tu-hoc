-- contract: v2 on
ALTER TABLE orders DROP COLUMN legacy_note;
CREATE INDEX CONCURRENTLY i ON orders (total);
