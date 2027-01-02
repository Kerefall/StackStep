`UNIQUE` запрещает повторы в столбце или в сочетании столбцов. Первичный ключ в таблице один, а уникальных ограничений бывает несколько:

```sql
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
INSERT INTO accounts (email) VALUES ('anna@example.com');
INSERT INTO accounts (email) VALUES ('anna@example.com');
```

```text
UNIQUE constraint failed: accounts.email
```

Проверять занятость почты запросом из приложения недостаточно. Два человека могут отправить форму одновременно, и обе проверки скажут «свободно». Ограничение сработает в любом случае.

Несколько `NULL` в уникальном столбце разрешены: неизвестные значения не считаются равными. Так ведут себя и PostgreSQL, и SQLite, а SQL Server пропустит только один.
