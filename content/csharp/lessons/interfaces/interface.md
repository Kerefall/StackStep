**Интерфейс** перечисляет методы и свойства без данных и, как правило, без тел. Класс, который его реализует, обещает всё это иметь. Имена интерфейсов начинают с `I`:

```csharp
Notify(new EmailSender());
Notify(new FakeSender());

void Notify(ISender sender)
{
    Console.WriteLine(sender.Send("Привет"));
}

interface ISender
{
    string Send(string text);
}

class EmailSender : ISender
{
    public string Send(string text) => $"письмо: {text}";
}

class FakeSender : ISender
{
    public string Send(string text) => "ничего не отправлено";
}
```

Вывод:

```text
письмо: Привет
ничего не отправлено
```

Методу `Notify` всё равно, что ему дали: почту, СМС или заглушку для проверки. Важно лишь умение `Send`. Поэтому код можно менять по частям.

Чем интерфейс отличается от абстрактного класса? Базовый класс один, а интерфейсов можно реализовать сколько угодно: `class Phone : ICamera, IPlayer`. Базовый класс делится готовым кодом, интерфейс описывает только возможности.

Вы уже пользовались интерфейсами: `IReadOnlyList<T>` — договор «можно читать по индексу».
