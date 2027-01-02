Курьер и повар — сотрудники: у обоих есть имя и оклад. Общее описывают в базовом классе, а остальные его **наследуют** через двоеточие:

```csharp
var c = new Courier("Ильдар", 40000, 15);
Console.WriteLine(c.Name);
Console.WriteLine(c.Describe());
Console.WriteLine(c.Bonus());

class Employee(string name, int salary)
{
    public string Name { get; } = name;
    public int Salary { get; } = salary;
    public string Describe() => $"{Name}, оклад {Salary}";
}

class Courier(string name, int salary, int orders) : Employee(name, salary)
{
    public int Bonus() => orders * 100;
}
```

Вывод:

```text
Ильдар
Ильдар, оклад 40000
1500
```

`Courier` получил всё из `Employee` и добавил своё. Сначала выполняется конструктор базового класса, ему передают аргументы после двоеточия. В обычном конструкторе для этого пишут `: base(name, salary)`.

Базовый класс может быть только один.

Наследование отвечает на вопрос «является ли?»: курьер **является** сотрудником. Если связь другая, например «у машины **есть** двигатель», двигатель хранят в поле. К `private`-полям базового класса наследник доступа не имеет, для него есть пометка `protected`.
