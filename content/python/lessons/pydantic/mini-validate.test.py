test("Приведение и лишнее поле", lambda: assert_equal(validate({"age": "28", "x": 1}, {"age": int}), {"age": 28}))
def errors():
    try:
        validate({"a": "x", "c": None}, {"a": int, "b": str, "c": float})
    except ValueError as e:
        assert_equal(str(e), "a, b, c")
        return
    raise AssertionError("ожидалось ValueError")
test("Все ошибки сразу", errors)
test("Пустая схема", lambda: assert_equal(validate({"a": 1}, {}), {}))
