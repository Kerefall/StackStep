CREATE VIEW customers_public AS
SELECT id, city,
       SUBSTR(email, 1, 1) || '***' || SUBSTR(email, INSTR(email, '@')) AS masked_email
FROM customers;
