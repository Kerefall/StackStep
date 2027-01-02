Выражение `(2 + 3) * 4` состоит из меньших выражений. Такую вложенность удобно описать записями: число — это `Num`, сумма — `Add` из двух выражений:

```csharp
Expr e = new Add(new Num(2), new Add(new Num(3), new Num(4)));
Console.WriteLine(Count(e));

int Count(Expr expr) => expr switch
{
    Num => 1,
    Add(var left, var right) => Count(left) + Count(right),
    _ => throw new InvalidOperationException()
};

abstract record Expr;
record Num(int Value) : Expr;
record Add(Expr Left, Expr Right) : Expr;
```

Вывод:

```text
3
```

Метод `Count` считает, сколько чисел в выражении. Он рекурсивный: для числа ответ известен сразу, а для суммы складываются ответы двух частей.

Записи могут наследовать друг друга, как классы. Здесь `Expr` — общий предок без данных.

Так устроены внутри калькуляторы, шаблонизаторы и сами компиляторы: текст превращают в дерево и обходят его.
