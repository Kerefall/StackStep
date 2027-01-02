await Check.Test("один параметр", () => Check.Equal("42", Router.Match("/books/{id}", "/books/42")?["id"] ?? "нет"));
await Check.Test("два параметра", () =>
{
    var r = Router.Match("/users/{user}/orders/{order}", "/users/5/orders/9");
    Check.Equal("5-9", $"{r?["user"]}-{r?["order"]}");
});
await Check.Test("без параметров", () => Check.Equal(0, Router.Match("/about", "/about")?.Count ?? -1));
await Check.Test("мало частей", () => Check.True(Router.Match("/books/{id}", "/books") == null, "ожидался null"));
await Check.Test("другая часть", () => Check.True(Router.Match("/books/{id}", "/films/42") == null, "ожидался null"));
