BEGIN;
UPDATE products SET stock = stock - 5 WHERE id = 9;
INSERT INTO products (id, name, category_id, price, stock)
VALUES (15, 'Лампа настольная (уценка)', 7, 1990, 5);
COMMIT;
