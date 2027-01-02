class _Half:
    def apply(self, amount):
        return amount // 2
def plain():
    o = Order()
    o.add(Line(100, 2))
    o.add(Line(50, 1))
    assert_equal(o.total(), 250)
test("Без скидки", plain)
def half():
    o = Order(_Half())
    o.add(Line(100, 2))
    assert_equal(o.total(), 100)
test("Со скидкой", half)
test("Пустой заказ", lambda: assert_equal(Order().total(), 0))
def separate():
    a = Order()
    a.add(Line(1, 1))
    assert_equal(Order().total(), 0)
test("Заказы независимы", separate)
