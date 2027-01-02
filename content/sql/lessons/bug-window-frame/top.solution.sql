WITH ranked AS (
  SELECT category_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC, id) AS place
  FROM products
  WHERE category_id IS NOT NULL
)
SELECT category_id, name, price
FROM ranked
WHERE place = 1
ORDER BY category_id;
