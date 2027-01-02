Подрядчику нужны данные о покупателях без личных сведений. Создайте представление `customers_public` со столбцами:

1. `id`;
2. `city`;
3. `masked_email` — первая буква почты, затем `***` и часть адреса начиная с `@`. Например, `a***@example.com`. Если почты нет — `NULL`.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)
```

В PostgreSQL подрядчику затем выдали бы право только на это представление.
