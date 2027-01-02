В C# 14 появилась более просторная запись. В блоке `extension` получателя указывают один раз, а внутри пишут обычные методы и даже **свойства**:

```csharp
Console.WriteLine("  ".IsBlank);
Console.WriteLine("ура".Repeat(3));

static class TextExtensions
{
    extension(string text)
    {
        public bool IsBlank => text.Trim() == "";

        public string Repeat(int times)
        {
            string result = "";
            for (int i = 0; i < times; i++)
            {
                result += text;
            }
            return result;
        }
    }
}
```

Вывод:

```text
True
ураураура
```

Раньше свойства-расширения были невозможны, только методы. Старая запись с `this` по-прежнему работает, и в существующих проектах вы увидите в основном её.

Расширениями легко увлечься. Если тип ваш, добавьте метод прямо в него. Если же действие нужно в одном месте, хватит обычного метода.
