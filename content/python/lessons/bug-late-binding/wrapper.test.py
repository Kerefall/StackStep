def t0():
    log = []

    @logged(log)
    def add(a, b):
        return a + b

    assert_equal(add(2, 3), 5)
    assert_equal(log, ["add"])


test("результат не теряется", t0)
