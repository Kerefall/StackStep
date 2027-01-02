Обычное поле есть у каждого объекта. **Статическое** принадлежит самому классу и существует в одном экземпляре:

```csharp
var a = new Ticket("Опера");
var b = new Ticket("Балет");
Console.WriteLine(a);
Console.WriteLine(b);
Console.WriteLine(Ticket.Issued);

class Ticket
{
    public static int Issued { get; private set; }

    private readonly int number;
    private readonly string show;

    public Ticket(string show)
    {
        Issued++;
        number = Issued;
        this.show = show;
    }

    public override string ToString() => $"№{number} {show}";
}
```

Вывод:

```text
№1 Опера
№2 Балет
2
```

К статическому обращаются по имени класса: `Ticket.Issued`. Так же вы вызывали `Math.Clamp` и `int.Parse`.

`ToString` есть у любого объекта, его вызывает `Console.WriteLine`. Без своей версии напечатается только имя типа. Слово `override` означает «заменяю готовый вариант», подробнее о нём — в модуле о наследовании.

Не увлекайтесь изменяемыми статическими данными: их видит вся программа, и трудно понять, кто их поменял.
