Если методу передали бессмыслицу, лучше сразу сказать об этом, чем вернуть неверный ответ. Исключение бросают словом `throw`:

```csharp
try
{
    Withdraw(100, 250);
}
catch (NotEnoughMoneyException e)
{
    Console.WriteLine($"{e.Message} Не хватает: {e.Missing}");
}

int Withdraw(int balance, int sum)
{
    if (sum <= 0)
    {
        throw new ArgumentOutOfRangeException(nameof(sum), "Сумма должна быть больше нуля.");
    }
    if (sum > balance)
    {
        throw new NotEnoughMoneyException(sum - balance);
    }
    return balance - sum;
}

class NotEnoughMoneyException(int missing) : Exception("Недостаточно денег.")
{
    public int Missing => missing;
}
```

Вывод:

```text
Недостаточно денег. Не хватает: 150
```

Готовых типов обычно хватает: `ArgumentException` — плохой аргумент, `InvalidOperationException` — действие сейчас невозможно. Свой тип создают, когда вызывающему важно отличить эту ситуацию от других.

`nameof(sum)` даёт имя параметра строкой и не сломается при переименовании.

Поймали исключение и хотите передать дальше? Пишите просто `throw;`. Запись `throw e;` сотрёт сведения о том, где ошибка возникла.
