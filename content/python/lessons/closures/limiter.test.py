def two():
    allow = make_limiter(2)
    assert_equal([allow(), allow(), allow(), allow()], [True, True, False, False])
test("Две попытки", two)
def zero():
    assert_equal(make_limiter(0)(), False)
test("Ноль попыток", zero)
def separate():
    a = make_limiter(1)
    b = make_limiter(1)
    a()
    assert_equal(b(), True)
test("Независимые ограничители", separate)
