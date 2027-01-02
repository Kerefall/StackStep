Для **каждого** клиента посчитайте заказы с промокодом `SPRING`: `id`, `name`, `spring_orders`, по `id`. У кого таких нет, должен стоять 0.

**Что вы увидите:** в ответе только несколько клиентов, нулей нет.

```text
customers (id, name, email, city, registered_at, referred_by)
orders (id, customer_id, status, created_at, delivered_at, promo_code)
```
