Самая коварная ошибка: Singleton принимает в конструкторе Scoped-сервис. Singleton живёт вечно и держит свой Scoped вместе с собой. Подключение к базе, рассчитанное на один запрос, оказывается общим для всех.

Правило: **сервис не должен зависеть от того, кто живёт меньше него**.

В среде `Development` контейнер проверяет это сам и сообщает: `Cannot consume scoped service ... from singleton`.

Если Singleton всё-таки нужен Scoped-сервис, он создаёт область на время работы:

```csharp
class Cleaner(IServiceScopeFactory scopes)
{
    public void Run()
    {
        using var scope = scopes.CreateScope();
        var store = scope.ServiceProvider.GetRequiredService<Store>();
        store.DeleteOld();
    }
}

class Store
{
    public void DeleteOld() { }
}
```

Область закончится вместе с `using`, и сервис будет освобождён вовремя. Так поступают все фоновые службы.
