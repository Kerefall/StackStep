**Атрибут** — пометка в квадратных скобках. Сам он ничего не делает: его читает другой код. `[HttpGet]` читает маршрутизация, `[Authorize]` — проверка прав, `[Required]` — проверка данных.

Можно создать свой и прочитать его во время работы:

```csharp
using System.Reflection;

var info = typeof(Report).GetCustomAttribute<OwnerAttribute>();
Console.WriteLine(info?.Team);

[Owner("аналитика")]
class Report { }

class OwnerAttribute(string team) : Attribute
{
    public string Team => team;
}
```

Вывод:

```text
аналитика
```

В C# принято имя класса с окончанием `Attribute`, при использовании его опускают.

Чтение атрибутов относится к **отражению**: программа изучает собственные типы. Это медленнее обычного кода, поэтому ASP.NET Core делает такую работу один раз, при запуске.
