WITH reader_loans AS (
  SELECT reader_id, COUNT(*) AS loans_count
  FROM loans
  GROUP BY reader_id
),
average AS (
  SELECT AVG(loans_count) AS value
  FROM reader_loans
)
SELECT r.name, l.loans_count
FROM reader_loans AS l
JOIN readers AS r ON r.id = l.reader_id
WHERE l.loans_count > (SELECT value FROM average)
ORDER BY l.loans_count DESC, r.name;
