SELECT name, stock, (stock + 11) / 12
FROM products
WHERE stock > 0;
