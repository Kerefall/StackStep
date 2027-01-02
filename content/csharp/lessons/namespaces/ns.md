В большой программе сотни классов, и имена вроде `Order` повторяются. **Пространство имён** работает как фамилия: `Shop.Orders.Order` и `Army.Order` — разные типы.

Обычно один класс занимает один файл, а пространство имён объявляют первой строкой:

```csharp
// файл Orders/Order.cs
namespace Shop.Orders;

public record Order(int Id, decimal Sum);
```

```csharp
// файл Program.cs
using Shop.Orders;

var order = new Order(1, 500m);
```

`using` в начале файла избавляет от полного имени. Без него пришлось бы писать `new Shop.Orders.Order(1, 500m)`.

Самые частые пространства (`System`, `System.Linq`, `System.Collections.Generic`) современные проекты подключают автоматически. Поэтому `List` и `Console` работали у вас сразу, а для `StringBuilder` понадобился `using System.Text;`.

Доступность типов задают так: `public` — виден всем, `internal` — только внутри своего проекта. Если ничего не написать, класс будет `internal`.
