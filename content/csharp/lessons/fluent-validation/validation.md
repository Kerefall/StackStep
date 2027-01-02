Данным от клиента верить нельзя. Хорошая проверка сообщает **обо всех** ошибках сразу, а не по одной.

Простые правила пишут атрибутами. В .NET 10 Minimal API умеет проверять их сам:

```csharp
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapPost("/books", (NewBook book) => Results.Ok(book));
app.Run();

public record NewBook([Required] string Title, [Range(1, 5000)] int Pages);
```

Если правила зависят друг от друга или от базы, удобнее библиотека **FluentValidation** (Apache 2.0):

```csharp
public class TripValidator : AbstractValidator<Trip>
{
    public TripValidator()
    {
        RuleFor(t => t.City).NotEmpty().MaximumLength(50);
        RuleFor(t => t.End).GreaterThan(t => t.Start)
            .WithMessage("Возвращение должно быть позже отъезда");
    }
}

var result = await validator.ValidateAsync(trip);
if (!result.IsValid) return Results.ValidationProblem(result.ToDictionary());
```

Правила лежат в отдельном классе, их легко проверить тестом.

Раньше библиотеку подключали к MVC пакетом `FluentValidation.AspNetCore`. Он устарел, вызывайте проверку явно, как в примере.
