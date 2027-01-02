CREATE TABLE search_log (id INTEGER PRIMARY KEY, input TEXT);
INSERT INTO search_log VALUES
  (1, 'чайник'), (2, ''' OR ''1'' = ''1'), (3, 'лампа - белая'),
  (4, 'торшер -- '), (5, 'д''Артаньян'), (6, 'плед');

SELECT id, input
FROM search_log
WHERE input LIKE '%''%' OR input LIKE '%--%'
ORDER BY id;
