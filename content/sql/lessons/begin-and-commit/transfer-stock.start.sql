BEGIN;
UPDATE products SET stock = stock - 5 WHERE id = 9;
ROLLBACK;
