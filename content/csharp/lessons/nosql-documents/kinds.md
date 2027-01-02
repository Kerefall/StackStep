**NoSQL** — общее имя баз, которые хранят данные не в связанных таблицах. Основные виды:

- **документные** — объекты вроде JSON: MongoDB, CouchDB;
- **ключ — значение** — быстрый словарь: Redis, Memcached;
- **колоночные** — огромные потоки записей на многих серверах: Cassandra;
- **графовые** — связи между объектами: Neo4j.

**MongoDB** хранит документы в коллекциях. Заказ вместе с товарами лежит одним куском, и собирать его из таблиц не нужно:

```csharp
var client = new MongoClient("mongodb://localhost:27017");
var orders = client.GetDatabase("shop").GetCollection<Order>("orders");

await orders.InsertOneAsync(new Order("Ида", ["чай", "мёд"], 700));
var big = await orders.Find(o => o.Total > 500).ToListAsync();

record Order(string Buyer, string[] Items, int Total)
{
    public ObjectId Id { get; init; } = ObjectId.GenerateNewId();
}
```

Структуру документа база не навязывает. Это удобно, но проверка ложится на программу: через год в коллекции окажутся документы трёх разных видов.

Сервер MongoDB распространяется по лицензии SSPL, которую не считают открытой в строгом смысле. Своему приложению она не мешает, а вот продавать саму базу как услугу ограничивает. Драйвер для .NET под Apache 2.0.
