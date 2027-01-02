Опишите тип `Product` так, чтобы функция `encode` выдавала JSON нужного вида. Поля структуры: `Title` (строка), `Price` (целое), `OldPrice` (целое).

```text
encode(Product{Title: "Чай", Price: 90, OldPrice: 120})
→  {"title":"Чай","price":90,"old_price":120}

encode(Product{Title: "Мёд", Price: 0})
→  {"title":"Мёд","price":0}
```

Старая цена пропускается, если она равна нулю. Обычная цена есть всегда.
