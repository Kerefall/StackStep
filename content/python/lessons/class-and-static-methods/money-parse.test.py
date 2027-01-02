def both():
    m = Money.parse("12.50")
    assert_equal((m.rub, m.kop), (12, 50))
test("Рубли и копейки", both)
def whole():
    m = Money.parse("7")
    assert_equal((m.rub, m.kop), (7, 0))
test("Без копеек", whole)
def zero():
    m = Money.parse("3.05")
    assert_equal((m.rub, m.kop), (3, 5))
test("Ноль впереди", zero)
def child():
    class Bonus(Money):
        pass
    assert_equal(type(Bonus.parse("1.00")).__name__, "Bonus")
test("Наследник", child)
