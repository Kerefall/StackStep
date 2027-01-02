Без внешнего ключа ничто не мешает записать заказ покупателя 999, которого нет. `REFERENCES` связывает столбец с ключом другой таблицы:

```sql
CREATE TABLE addresses (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  street TEXT NOT NULL
);
INSERT INTO addresses VALUES (1, 999, 'Липовая, 5');
```

```text
FOREIGN KEY constraint failed
```

Правило действует в обе стороны: нельзя сослаться на несуществующую строку и нельзя удалить строку, на которую ссылаются.

Если столбец необязательный, `NULL` допустим и означает «связи нет», как у товара без категории.

В SQLite проверка ключей по умолчанию **выключена**. Её включают для каждого подключения: `PRAGMA foreign_keys = ON`. В задачах курса она включена.
