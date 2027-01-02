SELECT ROUND(AVG(t.loans_count), 2)
FROM (
  SELECT reader_id, COUNT(*) AS loans_count
  FROM loans
  GROUP BY reader_id
) AS t;
