Допустим, нужны новые или отправленные заказы с промокодом `SUMMER`. Первая попытка выглядит убедительно:

```sql
SELECT id, status, promo_code
FROM orders
WHERE status = 'new' OR status = 'shipped' AND promo_code = 'SUMMER';
```

| id | status | promo_code |
|---|---|---|
| 116 | shipped | SUMMER |
| 117 | new | NULL |
| 118 | new | SUMMER |

Но в ответе оказался заказ 117 без промокода. Дело в том, что `AND` связывает сильнее, чем `OR`, как умножение сильнее сложения. База прочитала условие так: `status = 'new' OR (status = 'shipped' AND promo_code = 'SUMMER')`. Все новые заказы прошли без проверки промокода.

Скобки задают нужный порядок:

```sql
SELECT id, status, promo_code
FROM orders
WHERE (status = 'new' OR status = 'shipped') AND promo_code = 'SUMMER';
```

| id | status | promo_code |
|---|---|---|
| 116 | shipped | SUMMER |
| 118 | new | SUMMER |

Если в условии встречаются и `AND`, и `OR`, ставьте скобки, даже когда порядок и так верный. Тот, кто будет читать запрос после вас, не должен вспоминать таблицу приоритетов.
