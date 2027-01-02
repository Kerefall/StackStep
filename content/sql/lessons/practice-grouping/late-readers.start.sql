SELECT reader_id, COUNT(*) AS loans_count
FROM loans
GROUP BY reader_id
ORDER BY reader_id;
