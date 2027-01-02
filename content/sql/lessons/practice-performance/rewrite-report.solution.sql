SELECT b.id,
       COUNT(l.id) AS loans_count,
       MAX(l.loaned_on) AS last_loan,
       SUM(CASE WHEN l.id IS NOT NULL AND l.returned_on IS NULL THEN 1 ELSE 0 END) AS on_hand
FROM books AS b
LEFT JOIN loans AS l ON l.book_id = b.id
                    AND l.loaned_on >= '2024-01-01'
                    AND l.loaned_on < '2025-01-01'
GROUP BY b.id
ORDER BY b.id;
