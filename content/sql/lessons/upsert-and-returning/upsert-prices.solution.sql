INSERT INTO products (id, name, price, stock)
VALUES (8, 'Наволочка', 490, 0),
       (15, 'Плед', 1990, 0)
ON CONFLICT (id) DO UPDATE
SET price = excluded.price;
