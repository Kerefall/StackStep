Посчитайте долю каждого города в выручке. Учитывайте только заказы `delivered`.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)

orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```

Выведите город (вместо `NULL` — `не указан`), выручку и долю в процентах с округлением до одного знака. Упорядочьте по выручке от большей к меньшей.

Удобный план: CTE с выручкой по городам, затем запрос, который делит её на общую сумму.
