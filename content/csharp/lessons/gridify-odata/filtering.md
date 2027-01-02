Таблице заказов нужны отбор, сортировка и страницы. Писать параметр на каждое поле утомительно. Есть готовые решения.

**Gridify** (лицензия MIT) превращает строку в запрос LINQ:

```csharp
app.MapGet("/orders", ([AsParameters] GridifyQuery query, ShopDb db) =>
    db.Orders.Gridify(query));
// /orders?filter=total>500,status=paid&orderBy=date desc&page=2&pageSize=20
```

Запятая означает «и», `|` — «или». Отбор выполнит база.

**OData** — большой стандарт от Microsoft и организации OASIS. В нём описаны и отбор, и выбор полей, и связанные данные:

```csharp
builder.Services.AddControllers().AddOData(o =>
    o.Filter().OrderBy().Select().Expand().SetMaxTop(100));

[EnableQuery]
public IQueryable<Order> Get() => db.Orders;
// /orders?$filter=total gt 500&$select=id,total&$top=20
```

Его понимают Excel и Power BI, поэтому OData любят в корпоративных системах. Для простой таблицы он тяжеловат.

Общая опасность: клиент управляет запросом к базе. Ограничивайте размер страницы и список полей, иначе один запрос выгрузит всю таблицу или отсортирует её по столбцу без индекса.
