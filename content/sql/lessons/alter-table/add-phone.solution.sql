ALTER TABLE customers ADD COLUMN phone TEXT;
ALTER TABLE customers ADD COLUMN discount INTEGER NOT NULL DEFAULT 0;
UPDATE customers
SET discount = 5
WHERE registered_at < '2024-01-01';
