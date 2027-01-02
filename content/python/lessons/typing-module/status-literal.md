Напишите функцию `next_status(status)`. Параметр имеет тип `Literal["new", "paid", "sent"]`, сохранённый под именем `Status`. Переходы: `new` → `paid` → `sent`. Из `sent` перехода нет: верните `None`. Для любого другого значения вызовите `ValueError`: аннотация во время работы не защитит. Допустимые значения получите через `get_args(Status)`.

```text
next_status("new")  →  'paid'
```
