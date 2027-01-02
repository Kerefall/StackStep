Пользователь закрыл страницу, а сервер всё ещё строит для неё отчёт. Чтобы остановить работу, в асинхронные методы передают `CancellationToken`, жетон отмены:

```csharp
using var source = new CancellationTokenSource();
int done = 0;

try
{
    await BuildAsync(source.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine($"остановлено после {done}");
}

async Task BuildAsync(CancellationToken token)
{
    for (int page = 1; page <= 100; page++)
    {
        token.ThrowIfCancellationRequested();
        await Task.Delay(1, token);
        done = page;
        if (page == 3)
        {
            source.Cancel(); // обычно это делает кто-то снаружи
        }
    }
}
```

Вывод:

```text
остановлено после 3
```

Отмена здесь — **вежливая просьба**. Метод сам проверяет жетон и бросает `OperationCanceledException`. Никто не прервёт код посреди строки.

Жетон передают дальше во все вызовы, которые его принимают: `Task.Delay`, запросы в сеть и в базу.

`new CancellationTokenSource(TimeSpan.FromSeconds(5))` отменит работу сам через пять секунд. Так делают ограничение по времени.

В ASP.NET Core жетон текущего запроса можно получить прямо в параметрах обработчика.
