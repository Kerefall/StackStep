WITH reader_loans AS (
  SELECT reader_id, COUNT(*) AS loans_count
  FROM loans
  GROUP BY reader_id
)
SELECT *
FROM reader_loans;
