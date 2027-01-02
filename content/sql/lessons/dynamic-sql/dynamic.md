Иногда имя таблицы или столбца известно только во время работы: например, нужно обработать таблицы всех месяцев. Параметром имя не передать, поэтому текст запроса собирают и выполняют. В PostgreSQL:

```sql
CREATE FUNCTION count_rows(p_table text) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE result bigint;
BEGIN
  EXECUTE format('SELECT COUNT(*) FROM %I', p_table) INTO result;
  RETURN result;
END;
$$;
```

`%I` подставляет **имя** и при необходимости берёт его в кавычки. Значения передают отдельно:

```sql
EXECUTE 'SELECT COUNT(*) FROM orders WHERE status = $1'
  INTO result USING p_status;
```

В SQL Server для этого есть процедура `sp_executesql` с параметрами.

Склейка через `||` без `format` возвращает вас к инъекциям, только уже внутри базы.
