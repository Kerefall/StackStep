Найдите товары, которые **дороже средней цены своей категории**.

```text
products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL
```

Выведите `name`, `category_id`, `price`. Порядок строк не важен.
