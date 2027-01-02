У строк много полезных методов. Вот самые нужные:

```csharp
string raw = "  Анна@Mail.ru ";

string email = raw.Trim().ToLowerInvariant();
Console.WriteLine(email);
Console.WriteLine(email.Contains("@"));
Console.WriteLine(email.StartsWith("анна"));
Console.WriteLine(email.Replace("mail", "post"));
Console.WriteLine(email.IndexOf('@'));
Console.WriteLine(raw.Length);
```

Вывод:

```text
анна@mail.ru
True
True
анна@post.ru
4
15
```

`Trim` убирает пробелы по краям, `ToLowerInvariant` делает буквы маленькими одинаково на любом компьютере, `IndexOf` возвращает место символа или `-1`, если его нет.

Последняя строка вывода важна: длина `raw` прежняя. Строку **изменить нельзя**, каждый метод возвращает новую. Поэтому команда `raw.Trim();` сама по себе бесполезна: результат никуда не записан.

Пустую строку или строку из одних пробелов удобно распознавать так: `string.IsNullOrWhiteSpace(text)`.
