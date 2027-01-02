**Apache Cassandra** рассчитана на запись огромных объёмов на десятки серверов: показания датчиков, события, история сообщений. Главного сервера нет, выход одного из строя базу не останавливает.

Плата за это — жёсткие правила. Таблицу строят **под конкретный запрос**, соединений нет. Строки распределяются по серверам ключом раздела:

```sql
CREATE TABLE readings (
    sensor_id text, at timestamp, value double,
    PRIMARY KEY (sensor_id, at)
);
```

```csharp
var session = await Cluster.Builder().AddContactPoint("127.0.0.1").Build().ConnectAsync("home");
var query = await session.PrepareAsync("SELECT * FROM readings WHERE sensor_id = ? LIMIT 10");
var rows = await session.ExecuteAsync(query.Bind("kitchen"));
```

**Apache CouchDB** — документная база, с которой общаются обычными HTTP-запросами. Её сильная сторона — **репликация**: копии базы работают отдельно, даже без сети, а потом обмениваются изменениями. Каждый документ хранит номер версии `_rev`: запись со старым номером отклоняется с кодом `409`.

В .NET подойдёт `HttpClient` или библиотека `CouchDB.NET`.

Обе базы открытые, лицензия Apache 2.0. Для обычного сайта они избыточны: начинайте с реляционной.
