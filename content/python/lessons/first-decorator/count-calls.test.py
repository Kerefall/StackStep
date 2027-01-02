def counted():
    @count_calls
    def area(a, b=1):
        return a * b
    assert_equal(area.calls, 0)
    assert_equal(area(2, b=3), 6)
    area(1)
    assert_equal(area.calls, 2)
    assert_equal(area.__name__, "area", "имя функции")
test("Два вызова", counted)
def separate():
    @count_calls
    def a():
        pass
    @count_calls
    def b():
        pass
    a()
    assert_equal((a.calls, b.calls), (1, 0))
test("Счётчики независимы", separate)
def failing():
    @count_calls
    def bad():
        raise ValueError("x")
    try:
        bad()
    except ValueError:
        assert_equal(bad.calls, 1)
        return
    raise AssertionError("исключение должно пройти наружу")
test("Исключение проходит наружу", failing)
