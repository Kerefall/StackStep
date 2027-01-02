Менеджеру нужен список покупателей с городами.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)
```

Выведите для **всех** покупателей два столбца в таком порядке:

1. `city`
2. `name`

Порядок строк не важен.
