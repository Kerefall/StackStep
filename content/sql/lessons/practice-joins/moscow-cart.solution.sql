SELECT c.name, o.id, p.name, i.quantity
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
JOIN order_items AS i ON i.order_id = o.id
JOIN products AS p ON p.id = i.product_id
WHERE c.city = 'Москва' AND o.status = 'delivered'
ORDER BY o.id, p.id;
