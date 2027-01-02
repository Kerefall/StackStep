Что такое площадь «просто фигуры»? Ответа нет, он есть только у круга или прямоугольника. Такой метод объявляют **абстрактным**, без тела:

```csharp
List<Shape> shapes = [new Square(3), new Rect(2, 5)];
foreach (Shape s in shapes)
{
    Console.WriteLine(s.Info());
}

abstract class Shape
{
    public abstract int Area();
    public string Info() => $"{GetType().Name}: {Area()}";
}

class Square(int side) : Shape
{
    public override int Area() => side * side;
}

class Rect(int width, int height) : Shape
{
    public override int Area() => width * height;
}
```

Вывод:

```text
Square: 9
Rect: 10
```

Создать `new Shape()` нельзя: это недоделанный чертёж. Наследник обязан реализовать все абстрактные методы, иначе не скомпилируется.

Обратите внимание на `Info`. Он написан один раз в базовом классе, но пользуется методом `Area`, который напишут позже другие. Общий порядок действий задан сверху, детали — внизу.

Обратное действие — запретить наследование. Для этого класс помечают словом `sealed`.
