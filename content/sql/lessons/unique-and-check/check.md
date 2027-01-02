`CHECK` проверяет произвольное условие на строку:

```sql
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY,
  price INTEGER NOT NULL CHECK (price >= 0),
  status TEXT NOT NULL CHECK (status IN ('free', 'sold')),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  CHECK (ends_at > starts_at)
);
INSERT INTO tickets VALUES (1, -5, 'free', '2024-05-01', '2024-05-02');
```

```text
CHECK constraint failed: price >= 0
```

Последнее условие сравнивает два столбца, поэтому стоит отдельной строкой.

`CHECK` отклоняет строку, только если условие **ложно**. Результат «неизвестно» проходит: для `price NULL` проверка `price >= 0` ничего не запретит. Поэтому `CHECK` дополняют `NOT NULL`.

Условие видит только свою строку. Проверить другие таблицы оно не может.
