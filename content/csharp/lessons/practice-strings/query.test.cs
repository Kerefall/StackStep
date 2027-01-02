await Check.Test("второй параметр", () => Check.Equal("2", Query.Get("city=Омск&page=2", "page")));
await Check.Test("первый параметр", () => Check.Equal("Омск", Query.Get("city=Омск&page=2", "city")));
await Check.Test("нет такого", () => Check.Equal("", Query.Get("city=Омск", "page")));
await Check.Test("похожее имя", () => Check.Equal("5", Query.Get("homepage=1&page=5", "page")));
