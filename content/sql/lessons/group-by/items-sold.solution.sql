SELECT product_id,
       COUNT(*) AS orders_count,
       SUM(quantity) AS units
FROM order_items
GROUP BY product_id
ORDER BY units DESC, product_id;
