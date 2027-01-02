SELECT email, SUBSTR(email, 1, INSTR(email, '@') - 1)
FROM customers
WHERE email IS NOT NULL;
