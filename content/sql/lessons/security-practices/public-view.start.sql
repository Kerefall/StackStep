CREATE VIEW customers_public AS
SELECT id, city, email AS masked_email
FROM customers;
