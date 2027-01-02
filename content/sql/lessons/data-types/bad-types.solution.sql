CREATE TABLE import (id INTEGER PRIMARY KEY, price INTEGER);
INSERT INTO import VALUES (1, '450'), (2, '1 200'), (3, 99.5), (4, 'нет'), (5, NULL), (6, '30');

SELECT id, price, TYPEOF(price)
FROM import
WHERE TYPEOF(price) NOT IN ('integer', 'real')
ORDER BY id;
