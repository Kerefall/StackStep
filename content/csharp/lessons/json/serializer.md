Программы обмениваются данными в виде текста, чаще всего в формате **JSON**. Превращение объекта в текст называют сериализацией, обратное — десериализацией:

```csharp
using System.Text.Json;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);

string json = JsonSerializer.Serialize(new Product("Lamp", 250, null), options);
Console.WriteLine(json);

string input = """{ "name": "Desk", "price": 900, "color": "red" }""";
Product? desk = JsonSerializer.Deserialize<Product>(input, options);
Console.WriteLine(desk?.Name);
Console.WriteLine(desk?.Color);

record Product(string Name, int Price, string? Color);
```

Вывод:

```text
{"name":"Lamp","price":250,"color":null}
Desk
red
```

Настройки `Web` дают имена с маленькой буквы, как принято в JavaScript, и не требуют точного регистра при чтении. Так же работает ASP.NET Core.

Тройные кавычки `"""` позволяют писать текст, где встречаются обычные кавычки.

Осторожно: отсутствующее поле не вызовет ошибку, свойство просто получит значение по умолчанию. Обязательные поля помечайте словом `required`, а данные после чтения проверяйте. Если текст вообще не JSON, возникнет `JsonException`.
