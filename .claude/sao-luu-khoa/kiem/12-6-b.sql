ALTER TABLE orders DROP COLUMN legacy_note;
CREATE INDEX i ON orders (total);
