SELECT reader_id,
       COUNT(*) AS loans_count,
       SUM(CASE WHEN returned_on > due_on THEN 1 ELSE 0 END) AS late_count
FROM loans
GROUP BY reader_id
HAVING COUNT(*) >= 2
   AND SUM(CASE WHEN returned_on > due_on THEN 1 ELSE 0 END) >= 1
ORDER BY reader_id;
