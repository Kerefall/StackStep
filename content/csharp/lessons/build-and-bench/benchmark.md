Какой способ склеить строку быстрее? Замер одним `Stopwatch` обманывает: первый запуск медленный из-за компиляции, мешают другие программы. **BenchmarkDotNet** сам прогревает код, повторяет замер много раз и считает статистику:

```csharp
[MemoryDiagnoser]
public class JoinBench
{
    [Benchmark]
    public string Plus() { var s = ""; for (int i = 0; i < 100; i++) s += i; return s; }

    [Benchmark]
    public string Builder() { var b = new StringBuilder(); for (int i = 0; i < 100; i++) b.Append(i); return b.ToString(); }
}
```

Запуск: `BenchmarkRunner.Run<JoinBench>();`. Собирайте в режиме Release: `dotnet run -c Release`. `MemoryDiagnoser` покажет и выделенную память. Измеряйте только то место, которое действительно влияет на скорость приложения.
