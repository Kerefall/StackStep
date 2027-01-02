SELECT 'users' AS table_name, COUNT(*) AS rows_count FROM users
UNION ALL
SELECT 'shows', COUNT(*) FROM shows
UNION ALL
SELECT 'views', COUNT(*) FROM views
UNION ALL
SELECT 'payments', COUNT(*) FROM payments
ORDER BY table_name;
