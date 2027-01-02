Книга — это название, автор, число страниц. Хранить их в трёх отдельных переменных неудобно. **Класс** объединяет данные и действия в новый тип:

```csharp
var book = new Book();
book.Title = "Мы";
book.Pages = 200;
book.Read(50);

var other = new Book { Title = "Пикник на обочине", Pages = 190 };

Console.WriteLine($"{book.Title}: {book.PagesLeft()}");
Console.WriteLine($"{other.Title}: {other.PagesLeft()}");

class Book
{
    public string Title = "";
    public int Pages;
    public int Done;

    public void Read(int count)
    {
        Done += count;
    }

    public int PagesLeft() => Pages - Done;
}
```

Вывод:

```text
Мы: 150
Пикник на обочине: 190
```

Класс — чертёж, **объект** — изделие по нему. `new Book()` создаёт объект. Данные внутри (`Title`, `Pages`) называются полями, у каждого объекта они свои: мы читали первую книгу, вторая не изменилась.

Методы без слова `static` вызывают у объекта, через точку. Внутри метода поля того же объекта доступны просто по имени.
