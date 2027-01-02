Серверные СУБД хранят не только данные, но и код. Функция в PostgreSQL:

```sql
CREATE FUNCTION order_total(p_order_id integer)
RETURNS numeric
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(SUM(quantity * price), 0)
  FROM order_items
  WHERE order_id = p_order_id;
$$;

SELECT id, order_total(id) FROM orders;
```

Функция возвращает значение или таблицу, и её вызывают **внутри запроса**. `$$` ограничивает текст функции, чтобы не удваивать кавычки. `STABLE` обещает, что функция не меняет данные.

Осторожнее с вызовом для каждой строки: на 10 000 заказов это 10 000 маленьких запросов. Соединение с группировкой обычно быстрее.

В SQLite таких функций нет, их добавляет программа, которая открыла базу.
