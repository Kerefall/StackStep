CREATE TABLE coupons (
  customer_id INTEGER PRIMARY KEY,
  amount INTEGER NOT NULL,
  issued_on TEXT NOT NULL DEFAULT '2024-07-01'
);

INSERT INTO coupons (customer_id, amount)
SELECT id, 300
FROM customers
WHERE city = 'Москва';

ALTER TABLE coupons ADD COLUMN note TEXT;
