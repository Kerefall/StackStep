WITH RECURSIVE numbers AS (
  SELECT 1 AS n
)
SELECT n, n * 7
FROM numbers;
