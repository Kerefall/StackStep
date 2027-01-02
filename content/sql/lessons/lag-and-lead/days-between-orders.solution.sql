SELECT customer_id, id,
       CAST(JULIANDAY(created_at)
            - JULIANDAY(LAG(created_at) OVER (PARTITION BY customer_id
                                              ORDER BY created_at, id))
            AS INTEGER) AS days
FROM orders
ORDER BY customer_id, id;
