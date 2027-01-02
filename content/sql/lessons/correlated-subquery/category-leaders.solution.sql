SELECT p.name, p.category_id, p.price
FROM products AS p
WHERE p.price > (SELECT AVG(x.price)
                 FROM products AS x
                 WHERE x.category_id = p.category_id);
