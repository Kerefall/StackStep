BEGIN;
INSERT INTO orders (id, customer_id, status, created_at)
VALUES (119, 11, 'new', '2024-07-01');
COMMIT;
