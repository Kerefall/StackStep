Когда два ваших сервиса обмениваются тысячами сообщений в секунду, текстовый JSON становится обузой. **gRPC** передаёт компактные двоичные сообщения по HTTP/2. Договор описывают в файле `.proto`:

```text
syntax = "proto3";
service Stock { rpc Check (ItemRequest) returns (ItemReply); }
message ItemRequest { int32 id = 1; }
message ItemReply { int32 count = 1; }
```

При сборке из него создаются классы C#. Остаётся написать тело:

```csharp
public class StockService : Stock.StockBase
{
    public override Task<ItemReply> Check(ItemRequest request, ServerCallContext context) =>
        Task.FromResult(new ItemReply { Count = 12 });
}

builder.Services.AddGrpc();
app.MapGrpcService<StockService>();

// другой сервис
var reply = await client.CheckAsync(new ItemRequest { Id = 7 });
```

Шаблон проекта: `dotnet new grpc`.

Номера `= 1` — часть договора: в сообщении передаётся именно номер, а не имя поля. Менять и повторно использовать их нельзя.

Есть и **потоки**: сервер может присылать много ответов на один запрос.

Из браузера обычный gRPC не вызвать, нужна прослойка gRPC-Web. Для открытого API удобнее REST.
