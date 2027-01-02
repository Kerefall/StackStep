Тест не должен отправлять письма и списывать деньги. Вместо настоящего сервиса подставляют **подмену** с тем же интерфейсом. Библиотеки создают её за одну строку.

**NSubstitute**:

```csharp
var sender = Substitute.For<ISender>();
new Reminder(sender).Run(debts);
sender.Received(1).Send("a@b.ru", Arg.Any<string>());
```

**Moq**:

```csharp
var mock = new Mock<ISender>();
new Reminder(mock.Object).Run(debts);
mock.Verify(s => s.Send("a@b.ru", It.IsAny<string>()), Times.Once);
```

**FakeItEasy**:

```csharp
var sender = A.Fake<ISender>();
new Reminder(sender).Run(debts);
A.CallTo(() => sender.Send("a@b.ru", A<string>._))
    .MustHaveHappenedOnceExactly();
```

Все три умеют одно и то же: создают объект, задают ответы и проверяют, какие вызовы были. Выберите одну на весь проект, чтобы тесты читались одинаково.

Подмена может и отвечать: в NSubstitute это `rates.Get("USD").Returns(90m)`.

Библиотека **Shouldly** делает проверки похожими на фразу, а сообщение о падении понятнее: `total.ShouldBe(900)`, `names.ShouldContain("Анна")`.
