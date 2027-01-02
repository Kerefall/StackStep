**.NET MAUI** создаёт настоящие приложения для Android, iOS, macOS и Windows из одного проекта. Это преемник Xamarin.Forms, поддержка которого закончилась в 2024 году.

Интерфейс описывают на C# или в разметке XAML:

```csharp
public class CounterPage : ContentPage
{
    private int count;

    public CounterPage()
    {
        var button = new Button { Text = "Нажмите" };
        button.Clicked += (_, _) => button.Text = $"Нажато: {++count}";
        Content = new VerticalStackLayout { Children = { button } };
    }
}
```

Кнопка при этом родная для каждой системы. Доступ к камере, геолокации и уведомлениям тоже есть.

Попробовать: `dotnet workload install maui`, затем `dotnet new maui`. Для сборки под iOS нужен Mac.

Если у вас уже есть компоненты Blazor, их можно показать внутри приложения с помощью `BlazorWebView`.

MAUI разумен, когда команда пишет на C# и приложение деловое. Если нужен ещё и веб-интерфейс, посмотрите на Blazor. Среди сторонних вариантов есть Avalonia и Uno Platform, они поддерживают и Linux.
