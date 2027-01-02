Ошибка во время работы — это **исключение**. Если его не поймать, программа завершится. Опасный код помещают в `try`, а ответ на ошибку — в `catch`:

```csharp
Console.WriteLine(Divide("10", "4"));
Console.WriteLine(Divide("10", "0"));
Console.WriteLine(Divide("десять", "2"));

string Divide(string a, string b)
{
    try
    {
        int result = int.Parse(a) / int.Parse(b);
        return $"ответ {result}";
    }
    catch (DivideByZeroException)
    {
        return "на ноль делить нельзя";
    }
    catch (FormatException e)
    {
        return $"не число ({e.GetType().Name})";
    }
}
```

Вывод:

```text
ответ 2
на ноль делить нельзя
не число (FormatException)
```

Как только возникло исключение, остаток `try` пропускается и ищется подходящий `catch`. Если в этом методе его нет, поиск идёт дальше, в тот метод, который его вызвал.

Ловите конкретные типы ошибок. `catch (Exception)` перехватит вообще всё, включая опечатки в вашем коде. А пустой `catch { }` хуже всего: ошибка произошла, но никто об этом не узнает.

Для ожидаемых ситуаций исключения не нужны: проверить ввод лучше через `TryParse`.
