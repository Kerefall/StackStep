SELECT 'SELECT ''' || name || ''' AS name, COUNT(*) FROM "' || name || '";'
FROM sqlite_master
WHERE type = 'table'
ORDER BY name;
