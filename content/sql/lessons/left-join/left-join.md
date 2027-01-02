Внутреннее соединение теряет строки без пары, а часто нужны именно они. `LEFT JOIN` оставляет **все** строки левой таблицы. Если пары справа нет, её столбцы заполняются `NULL`:

```sql
SELECT c.id, c.name, o.id AS order_id, o.status
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE c.id IN (4, 7, 9)
ORDER BY c.id, o.id;
```

| id | name | order_id | status |
|---|---|---|---|
| 4 | Глеб Осин | 110 | delivered |
| 7 | Анна Крылова | NULL | NULL |
| 9 | Игорь Тихонов | 108 | delivered |
| 9 | Игорь Тихонов | 113 | delivered |

У Анны из Твери заказов нет, но в ответе она есть. У Игоря два заказа, и он занял две строки, как при обычном соединении.

«Левая» — та таблица, что записана раньше. Порядок теперь важен: `customers LEFT JOIN orders` сохраняет покупателей, `orders LEFT JOIN customers` — заказы.
