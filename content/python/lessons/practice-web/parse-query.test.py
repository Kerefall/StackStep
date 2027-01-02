test("Русское слово", lambda: assert_equal(parse_url("/books?q=%D0%BC%D0%B8%D1%80&page=2"), ("/books", {"q": "мир", "page": "2"})))
test("Без параметров", lambda: assert_equal(parse_url("/"), ("/", {})))
test("Повтор", lambda: assert_equal(parse_url("/a?x=1&x=2"), ("/a", {"x": "2"})))
