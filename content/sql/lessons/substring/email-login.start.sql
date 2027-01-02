SELECT email, INSTR(email, '@')
FROM customers
WHERE email IS NOT NULL;
