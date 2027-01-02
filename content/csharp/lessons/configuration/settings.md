Адрес базы на вашем ноутбуке и на сервере разный, а программа одна. Поэтому настройки держат отдельно, в `appsettings.json`:

```json
{
  "Shop": { "Currency": "RUB", "PageSize": 20 }
}
```

Раздел удобно читать сразу в объект:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOptions<ShopOptions>()
    .BindConfiguration("Shop")
    .Validate(o => o.PageSize > 0, "PageSize должен быть больше нуля")
    .ValidateOnStart();

var app = builder.Build();
app.MapGet("/", (Microsoft.Extensions.Options.IOptions<ShopOptions> o) => o.Value.PageSize);
app.Run();

class ShopOptions
{
    public string Currency { get; set; } = "";
    public int PageSize { get; set; }
}
```

Источников несколько, и следующий перекрывает предыдущий:

1. `appsettings.json`;
2. `appsettings.Development.json` — для текущей среды;
3. секреты пользователя (только при разработке);
4. переменные окружения: `Shop__PageSize=50`, уровни разделяют двумя подчёркиваниями;
5. аргументы командной строки.

`ValidateOnStart` не даст серверу запуститься с негодными настройками. Это лучше, чем ошибка у первого покупателя.
