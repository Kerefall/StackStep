var routes = new Dictionary<string, string>
{
    ["/orders"] = "http://orders",
    ["/orders/archive"] = "http://archive",
};
await Check.Test("простой путь", () => Check.Equal("http://orders/orders/15", Gateway.Resolve(routes, "/orders/15")));
await Check.Test("самый длинный префикс", () => Check.Equal("http://archive/orders/archive/3", Gateway.Resolve(routes, "/orders/archive/3")));
await Check.Test("граница слова", () => Check.Equal(null, Gateway.Resolve(routes, "/ordersabc")));
await Check.Test("нет маршрута", () => Check.Equal(null, Gateway.Resolve(routes, "/users")));
