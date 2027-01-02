```sql
CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE UNIQUE INDEX idx_customers_email ON customers (email);
DROP INDEX idx_orders_customer;
```

Имя выбираете вы, удобно включать в него таблицу и столбец. Уникальный индекс дополнительно запрещает повторы, как ограничение `UNIQUE`.

Результаты запросов индекс **не меняет**, он влияет только на скорость. Поэтому его можно добавлять и удалять, не трогая код.

Внешний ключ в PostgreSQL и SQLite индекс **не создаёт**. Столбец `orders.customer_id` придётся проиндексировать самим, об этом часто забывают.

На работающей базе PostgreSQL обычный `CREATE INDEX` блокирует запись в таблицу. Вариант `CREATE INDEX CONCURRENTLY` строится дольше, но запись не останавливает.

Лишние индексы удаляют. PostgreSQL ведёт статистику использования в представлении `pg_stat_user_indexes`.
