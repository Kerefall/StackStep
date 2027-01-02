SELECT c.name
FROM order_items AS i
JOIN products AS p ON p.id = i.product_id
JOIN categories AS c ON c.id = p.category_id;
