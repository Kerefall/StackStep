Свой метод `Test` годится для учёбы. В проектах берут фреймворк: он сам находит тесты, запускает их и показывает, что упало. Все три запускаются командой `dotnet test`.

В **xUnit** тест без параметров помечают `[Fact]`, а тест с данными `[Theory]`:

```csharp
public class CartTests
{
    [Theory]
    [InlineData(999, 999)]
    [InlineData(1000, 900)]
    public void Total(int price, int expected) =>
        Assert.Equal(expected, Cart.Total(price));
}
```

То же в соседних фреймворках:

- **NUnit**: класс `[TestFixture]`, тест `[Test]`, данные `[TestCase(999, 999)]`, проверка `Assert.That(total, Is.EqualTo(900))`;
- **MSTest** (от Microsoft): `[TestClass]`, `[TestMethod]`, данные `[DataRow(999, 999)]`, проверка `Assert.AreEqual(900, total)`.

Заметное отличие: xUnit создаёт новый объект класса для каждого теста. NUnit по умолчанию использует один объект на все тесты, и поля переходят из теста в тест.
