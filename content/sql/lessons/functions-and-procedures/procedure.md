Процедура выполняет **действие**, её вызывают отдельной командой:

```sql
CREATE PROCEDURE write_off(p_product integer, p_qty integer)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE products SET stock = stock - p_qty
  WHERE id = p_product AND stock >= p_qty;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Недостаточно товара %', p_product;
  END IF;
END;
$$;

CALL write_off(4, 2);
```

В языке `plpgsql` есть переменные, условия и циклы. Внутри процедуры, в отличие от функции, можно завершать транзакции. В SQL Server процедуру вызывают через `EXEC`.

За: логика рядом с данными, одна на все приложения, меньше обращений по сети. Против: такой код труднее тестировать, хранить в git и переносить на другую СУБД. Поэтому в базе обычно держат правила о данных, а остальное — в приложении.
