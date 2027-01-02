Создайте две таблицы. Все `id` — `INTEGER PRIMARY KEY`.

- `owners`: `id`, `name`, `phone`;
- `pets`: `id`, `owner_id` (ссылка на `owners`), `name`, `species`.

Все остальные столбцы, кроме `id`, — обязательные. `owner_id` имеет тип `INTEGER`, текстовые столбцы — `TEXT`. Телефон не должен повторяться.
