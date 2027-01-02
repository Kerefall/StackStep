**Конструктор** выполняется при создании объекта. Его имя совпадает с именем класса, а тип результата не пишут. Он гарантирует, что объект не появится без нужных данных:

```csharp
var trip = new Trip("Сочи", 5);
Console.WriteLine(trip.City);
Console.WriteLine(trip.Days);

class Trip
{
    public string City;
    public int Days;

    public Trip(string city, int days)
    {
        City = city;
        Days = days;
    }
}
```

Вывод:

```text
Сочи
5
```

Теперь `new Trip()` без аргументов не скомпилируется. Пока конструктора нет, компилятор создаёт пустой сам.

Тот же класс можно записать короче, с **основным конструктором**. Параметры стоят сразу после имени класса и видны во всём его теле:

```csharp
Console.WriteLine(new Trip("Сочи", 5).Info());

class Trip(string city, int days)
{
    public string Info() => $"{city}, дней: {days}";
}
```

Вывод:

```text
Сочи, дней: 5
```

Если имя параметра совпало с именем поля, к полю обращаются через `this`: `this.city = city;`.
