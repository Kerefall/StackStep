Поля и методы без пометки — `private`: их видно только внутри класса. Открывайте лишь то, что действительно нужно другим.

Особенно внимательно обращайтесь с коллекциями. Если отдать наружу сам `List`, его смогут очистить в обход ваших правил:

```csharp
var cart = new Cart();
cart.Add("чай");
cart.Add("");
Console.WriteLine(cart.Items.Count);

class Cart
{
    private readonly List<string> items = [];

    public IReadOnlyList<string> Items => items;

    public void Add(string name)
    {
        if (name != "")
        {
            items.Add(name);
        }
    }
}
```

Вывод:

```text
1
```

`IReadOnlyList<string>` показывает список «только для просмотра»: методов `Add` и `Clear` у него нет.

`readonly` запрещает подменить само поле другим списком, но содержимое менять по-прежнему можно. Это частая путаница.

Польза простая: если в корзине оказался пустой товар, искать ошибку нужно только внутри `Cart`.
