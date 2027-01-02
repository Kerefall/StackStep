Коллекцию выбирают по вопросу, который задают чаще всего:

- «Что под номером 5?» — массив или `List<T>`;
- «Какое значение у этого ключа?» — `Dictionary`;
- «Есть ли такой элемент?» — `HashSet`;
- «Кто следующий?» — `Queue` или `Stack`.

Коллекции можно вкладывать. Словарь, где значение — список, группирует данные:

```csharp
Dictionary<string, List<string>> byCity = new();
Add("Тверь", "Ира");
Add("Псков", "Лев");
Add("Тверь", "Ян");
Console.WriteLine(string.Join(", ", byCity["Тверь"]));

void Add(string city, string name)
{
    if (!byCity.ContainsKey(city))
    {
        byCity[city] = [];
    }
    byCity[city].Add(name);
}
```

Вывод:

```text
Ира, Ян
```

Сначала убеждаемся, что список для ключа существует, потом добавляем. Забытая проверка — частая причина `KeyNotFoundException`.

Если сомневаетесь, начните с `List<T>`: заменить его позже нетрудно.
