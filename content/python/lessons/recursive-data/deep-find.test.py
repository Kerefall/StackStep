test("Разная глубина", lambda: assert_equal(find_all({"id": 1, "items": [{"id": 2}, {"x": {"id": 3}}]}, "id"), [1, 2, 3]))
test("Ключа нет", lambda: assert_equal(find_all([1, "id", None], "id"), []))
test("Внутри найденного", lambda: assert_equal(find_all({"a": {"a": 5}}, "a"), [{"a": 5}, 5]))
