Триггер — код, который база выполняет сама при вставке, изменении или удалении строк. Он есть и в SQLite:

```sql
CREATE TABLE price_log (product_id INTEGER, old_price INTEGER, new_price INTEGER);

CREATE TRIGGER log_price AFTER UPDATE OF price ON products
WHEN OLD.price <> NEW.price
BEGIN
  INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price);
END;

UPDATE products SET price = 480 WHERE id IN (1, 8);
SELECT * FROM price_log;
```

| product_id | old_price | new_price |
|---|---|---|
| 1 | 450 | 480 |
| 8 | 450 | 480 |

`OLD` — строка до изменения, `NEW` — после. Условие `WHEN` отсеивает пустые изменения.

Триггер работает для любого источника, в этом его сила. И слабость тоже: из текста `UPDATE` не видно, что произойдёт ещё что-то. Используйте триггеры для журналов и контроля, а не для основной логики.

В PostgreSQL код триггера выносят в отдельную функцию, которую `CREATE TRIGGER` вызывает.
