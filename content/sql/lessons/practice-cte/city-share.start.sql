WITH city_revenue AS (
  SELECT c.city, SUM(i.quantity * i.price) AS revenue
  FROM customers AS c
  JOIN orders AS o ON o.customer_id = c.id
  JOIN order_items AS i ON i.order_id = o.id
  GROUP BY c.city
)
SELECT city, revenue
FROM city_revenue;
