Заготовка создаёт таблицу `status_log`. Добавьте триггер `log_status`: при изменении столбца `status` в `orders` он записывает `id` заказа, старый и новый статус. Если статус не изменился, запись не нужна.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Проверка обновит несколько заказов и прочитает журнал.
