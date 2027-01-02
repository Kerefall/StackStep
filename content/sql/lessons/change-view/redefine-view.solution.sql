DROP VIEW IF EXISTS stock_alerts;
CREATE VIEW stock_alerts AS
SELECT id, name, stock
FROM products
WHERE stock < 10;
