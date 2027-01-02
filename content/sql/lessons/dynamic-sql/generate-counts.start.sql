SELECT 'SELECT COUNT(*) FROM ' || name
FROM sqlite_master
WHERE type = 'table'
ORDER BY name;
