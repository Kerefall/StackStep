Команды, которые меняют **структуру** базы, называют DDL, языком определения данных. Это `CREATE`, `ALTER`, `DROP` и `TRUNCATE`.

Таблицу описывают списком столбцов. У каждого — имя, тип и правила:

```sql
CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  rating INTEGER DEFAULT 5
);

INSERT INTO suppliers (id, name) VALUES (1, 'Глина и печь');
SELECT * FROM suppliers;
```

| id | name | phone | rating |
|---|---|---|---|
| 1 | Глина и печь | NULL | 5 |

`NOT NULL` запрещает пустое значение, `DEFAULT` подставляет значение, если его не указали. Телефон можно пропустить, имя — нельзя.

Имена лучше писать латиницей, строчными буквами, через подчёркивание: `created_at`. PostgreSQL приводит имена без кавычек к строчным буквам, и `createdAt` там превратится в `createdat`.

Повторное создание даёт ошибку. В скриптах пишут `CREATE TABLE IF NOT EXISTS`. Учтите, что структуру уже существующей таблицы эта команда не проверяет.
