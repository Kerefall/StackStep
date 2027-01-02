Открытое поле может изменить кто угодно и на что угодно. Поэтому наружу выставляют **свойства**. Снаружи они выглядят как поля, а внутри это пара методов: `get` для чтения и `set` для записи:

```csharp
var acc = new Account("Юля");
acc.Deposit(300);
Console.WriteLine($"{acc.Owner}: {acc.Balance}");
Console.WriteLine(acc.IsRich);

class Account(string owner)
{
    public string Owner { get; } = owner;
    public int Balance { get; private set; }
    public bool IsRich => Balance > 1000;

    public void Deposit(int sum)
    {
        if (sum > 0)
        {
            Balance += sum;
        }
    }
}
```

Вывод:

```text
Юля: 300
False
```

Здесь три разных свойства:

- `{ get; }` — только чтение, значение задаётся при создании;
- `{ get; private set; }` — читают все, меняет только сам класс;
- `IsRich => ...` — вычисляется при каждом обращении, ничего не хранит.

Команда `acc.Balance = 1000000;` снаружи не скомпилируется. Единственный путь пополнить счёт — метод `Deposit`, а он проверяет сумму. Такая защита данных называется **инкапсуляцией**.
