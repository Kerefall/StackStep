test("Только хост", lambda: assert_equal(make_url("site.ru"), "site.ru"))
test("Путь", lambda: assert_equal(make_url("site.ru", "books", "12"), "site.ru/books/12"))
test("Путь и параметры", lambda: assert_equal(make_url("site.ru", "search", q="python", page=2), "site.ru/search?q=python&page=2"))
test("Параметры без пути", lambda: assert_equal(make_url("a.ru", x=1), "a.ru?x=1"))
