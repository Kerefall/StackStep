Вы уже передавали зависимости через конструктор. Когда классов много, собирать их вручную утомительно: сервису нужен репозиторий, тому — подключение, тому — настройки. Эту работу берёт **контейнер**. Ему сообщают, какой класс соответствует интерфейсу, и он создаёт всю цепочку:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<IBookStore, MemoryBookStore>();
builder.Services.AddScoped<Library>();

var app = builder.Build();
app.MapGet("/count", (Library library) => library.Count());
app.Run();

interface IBookStore { List<string> All(); }

class MemoryBookStore : IBookStore
{
    public List<string> All() => ["Мы", "Вий"];
}

class Library(IBookStore store)
{
    public int Count() => store.All().Count;
}
```

`Library` не знает, где хранятся книги. Чтобы перейти на базу данных, достаточно заменить одну строку регистрации.

Контейнер живёт в пакетах **Microsoft.Extensions**. В этом же семействе настройки, журнал, кэш и фоновые службы. Ими можно пользоваться и в консольной программе: `Host.CreateApplicationBuilder(args)`.

Если сервис забыли зарегистрировать, запрос завершится ошибкой `Unable to resolve service`.
