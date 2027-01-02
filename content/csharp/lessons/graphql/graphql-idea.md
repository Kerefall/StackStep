Экран телефона показывает название книги и имя автора. С REST понадобятся два запроса и куча лишних полей. В **GraphQL** клиент описывает, что именно ему нужно:

```text
query { book(id: 1) { title author { name } } }
```

В ответ придут ровно эти поля. Чтение называется query, изменение — mutation, подписка на события — subscription. Все возможности описаны **схемой** с типами.

**Hot Chocolate** (MIT) — самый популярный сервер для .NET. Схему он строит по классам:

```csharp
builder.Services.AddGraphQLServer().AddQueryType<Query>();
app.MapGraphQL();   // /graphql, в браузере откроется страница для запросов

public class Query
{
    public Book? GetBook(int id, Catalog catalog) => catalog.Find(id);
}
```

**GraphQL.NET** (MIT) старше и даёт больше ручного управления схемой:

```csharp
builder.Services.AddGraphQL(b => b.AddAutoSchema<Query>().AddSystemTextJson());
app.UseGraphQL("/graphql");
```

Цена гибкости: кэшировать ответы труднее, а хитрый вложенный запрос может перегрузить базу. Ограничивайте глубину и стоимость запросов. Проблему N + 1 решает **DataLoader**: он собирает номера и загружает всё одним обращением.
