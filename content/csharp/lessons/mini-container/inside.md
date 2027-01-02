Внутри контейнер проще, чем кажется. Он хранит словарь «тип → как создать и сколько хранить». Готовые объекты лежат в двух местах: Singleton — в общем словаре, Scoped — в словаре своей области.

Ключом служит сам тип, его даёт `typeof(T)`:

```csharp
Dictionary<Type, Func<object>> factories = new();
factories[typeof(Clock)] = () => new Clock();

object first = factories[typeof(Clock)]();
object second = factories[typeof(Clock)]();
Console.WriteLine(first is Clock);
Console.WriteLine(ReferenceEquals(first, second));

class Clock { }
```

Вывод:

```text
True
False
```

Так ведёт себя Transient: фабрика каждый раз создаёт новый объект. Для остальных времён жизни результат запоминают и при следующем обращении возвращают готовый.

Настоящий контейнер вдобавок сам находит конструктор и его параметры с помощью отражения, то есть изучения типов во время работы. Мы упростим задачу: фабрику напишет тот, кто регистрирует сервис.
