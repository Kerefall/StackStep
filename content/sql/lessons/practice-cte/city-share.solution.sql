WITH city_revenue AS (
  SELECT COALESCE(c.city, 'не указан') AS city,
         SUM(i.quantity * i.price) AS revenue
  FROM customers AS c
  JOIN orders AS o ON o.customer_id = c.id
  JOIN order_items AS i ON i.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY COALESCE(c.city, 'не указан')
)
SELECT city, revenue,
       ROUND(revenue * 100.0 / (SELECT SUM(revenue) FROM city_revenue), 1) AS share
FROM city_revenue
ORDER BY revenue DESC;
