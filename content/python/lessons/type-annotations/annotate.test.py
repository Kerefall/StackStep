test("Поведение прежнее", lambda: assert_equal(line("чай", 90.5, 2), "чай: 181.00"))
test("Аннотации", lambda: assert_equal({k: getattr(v, "__name__", v) for k, v in line.__annotations__.items()}, {"name": "str", "price": "float", "count": "int", "return": "str"}))
