test("Верный код", lambda: assert_equal(Card("1234").check("1234"), True))
test("Неверный код", lambda: assert_equal(Card("1234").check("0000"), False))
def block():
    c = Card("1")
    for i in range(3):
        c.check("x")
    assert_equal(c.check("1"), False)
test("Блокировка после трёх ошибок", block)
def reset():
    c = Card("1")
    c.check("x")
    c.check("x")
    assert_equal(c.check("1"), True)
    c.check("x")
    c.check("x")
    assert_equal(c.check("1"), True)
test("Верный код обнуляет счётчик", reset)
