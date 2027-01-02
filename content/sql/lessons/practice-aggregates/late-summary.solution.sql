SELECT COUNT(*),
       SUM(CASE WHEN returned_on > due_on THEN 1 ELSE 0 END),
       ROUND(AVG(JULIANDAY(returned_on) - JULIANDAY(loaned_on)), 1)
FROM loans
WHERE returned_on IS NOT NULL;
