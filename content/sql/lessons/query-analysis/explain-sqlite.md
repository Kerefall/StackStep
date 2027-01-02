Не гадайте, почему запрос медленный, — спросите базу. В SQLite перед запросом пишут `EXPLAIN QUERY PLAN`:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 1;
```

Запрос не выполняется, база лишь описывает, как собирается его выполнить. Без индекса:

```text
SCAN orders
```

`SCAN` — просмотр всей таблицы. После создания индекса по `customer_id`:

```text
SEARCH orders USING INDEX idx_orders_customer (customer_id=?)
```

`SEARCH` — поиск нужных строк. `USING COVERING INDEX` ещё лучше: все столбцы нашлись в индексе, к таблице обращаться не пришлось. `USE TEMP B-TREE FOR ORDER BY` означает отдельную сортировку.

Точный текст меняется от версии к версии, поэтому задач на него нет. Выполните эти команды сами.
