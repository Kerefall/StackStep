Базовый класс помечает метод словом `virtual`: «наследник может заменить». Наследник заменяет его через `override`:

```csharp
List<Notification> all =
[
    new Notification("Заказ принят"),
    new Sms("Заказ в пути")
];

foreach (Notification n in all)
{
    Console.WriteLine(n.Render());
}

class Notification(string text)
{
    protected string Text => text;
    public virtual string Render() => Text;
}

class Sms(string text) : Notification(text)
{
    public override string Render() => "СМС: " + base.Render();
}
```

Вывод:

```text
Заказ принят
СМС: Заказ в пути
```

Список хранит `Notification`, но у каждого объекта сработал **его собственный** `Render`. Решает настоящий тип объекта, а не тип переменной. Это называется **полиморфизмом**.

Выгода в том, что цикл не знает о видах уведомлений. Добавите `Email` — цикл менять не придётся.

`base.Render()` вызывает версию базового класса.

Если забыть `override` и просто написать метод с тем же именем, компилятор предупредит: старый метод будет скрыт, а не заменён, и через переменную базового типа вызовется прежняя версия.
