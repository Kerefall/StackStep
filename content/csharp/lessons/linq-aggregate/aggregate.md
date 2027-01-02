Часть методов LINQ возвращает не последовательность, а готовый ответ:

```csharp
int[] temps = [18, 25, 21, 30];

Console.WriteLine(temps.Sum());
Console.WriteLine(temps.Max());
Console.WriteLine(temps.Count(t => t > 20));
Console.WriteLine(temps.Any(t => t > 28));
Console.WriteLine(temps.All(t => t > 20));
Console.WriteLine(temps.First(t => t > 20));
Console.WriteLine(temps.FirstOrDefault(t => t > 100));
```

Вывод:

```text
94
30
3
True
False
25
0
```

- `Any` — есть ли хоть один; `All` — все ли подходят;
- `First` — первый подходящий. Если такого нет, будет ошибка;
- `FirstOrDefault` вместо ошибки даёт значение по умолчанию: ноль или `null`;
- `MaxBy(p => p.Price)` возвращает сам элемент с наибольшим признаком, а не признак.

`Max`, `Min` и `Average` на пустом наборе чисел вызывают ошибку, `Sum` возвращает ноль.

Чтобы узнать, есть ли элементы, пишите `Any()`, а не `Count() > 0`: он остановится на первом же элементе.
