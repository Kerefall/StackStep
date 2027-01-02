Клиенту неудобно знать адреса десяти сервисов. **API Gateway** принимает все запросы и пересылает нужному: `/orders/...` — заказам, `/catalog/...` — каталогу. Здесь же удобно проверять вход и ограничивать частоту запросов.

**YARP** (пакет `Yarp.ReverseProxy`) — обратный прокси от Microsoft. Он подключается к обычному приложению ASP.NET Core:

```csharp
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

var app = builder.Build();
app.MapReverseProxy();
app.Run();
```

Маршруты и адреса сервисов лежат в настройках.

**Ocelot** — шлюз на .NET, маршруты которого тоже описывают в JSON:

```csharp
builder.Services.AddOcelot();
// ...
await app.UseOcelot();
```

Бизнес-правилам в шлюзе не место: иначе он превратится в новый монолит.
