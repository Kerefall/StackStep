WITH order_totals AS (
  SELECT order_id, SUM(quantity * price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT order_id, total
FROM order_totals
WHERE total > (SELECT AVG(total) FROM order_totals)
ORDER BY total DESC, order_id;
