SELECT COALESCE(genre, 'без жанра') AS genre_name,
       CASE WHEN year < 2010 THEN 'старые' ELSE 'новые' END AS period,
       COUNT(*) AS books_count,
       SUM(copies) AS copies_count
FROM books
GROUP BY COALESCE(genre, 'без жанра'),
         CASE WHEN year < 2010 THEN 'старые' ELSE 'новые' END
ORDER BY genre_name, period;
