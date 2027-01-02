SELECT order_id, SUM(quantity * price) AS total
FROM order_items
GROUP BY order_id
HAVING SUM(quantity * price) > (
  SELECT AVG(t.total)
  FROM (SELECT SUM(quantity * price) AS total
        FROM order_items
        GROUP BY order_id) AS t
)
ORDER BY total DESC, order_id;
