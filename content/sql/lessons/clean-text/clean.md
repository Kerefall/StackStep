Данные, введённые людьми, редко бывают аккуратными. Помогают четыре функции:

```sql
SELECT UPPER('spring') AS up,
       LOWER('SPRING') AS low,
       TRIM('  чай ') AS trimmed,
       REPLACE('1 890 руб', ' ', '') AS no_spaces;
```

| up | low | trimmed | no_spaces |
|---|---|---|---|
| SPRING | spring | чай | 1890руб |

`REPLACE(s, что, чем)` заменяет **все** вхождения. `TRIM` убирает пробелы только по краям.

Чтобы сравнить без учёта регистра, приводят обе стороны: `LOWER(email) = LOWER('Anna@Example.com')`.

В SQLite `UPPER` и `LOWER` меняют только латинские буквы: `LOWER('ЧАЙ')` останется `ЧАЙ`. В PostgreSQL кириллица обрабатывается правильно, если у базы подходящая локаль.
