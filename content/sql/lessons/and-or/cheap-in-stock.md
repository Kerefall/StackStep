Найдите товары **дешевле 1000 рублей**, которые **есть в наличии** (остаток больше нуля).

```text
products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL
```

Выведите столбцы `name`, `price`, `stock`. Порядок строк не важен.
