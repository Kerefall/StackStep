test("Обычная", lambda: assert_equal(Delivery(5).price(), 150))
test("Экспресс", lambda: assert_equal(Express(5, 2).price(), 300))
test("Часы", lambda: assert_equal(Express(5, 2).hours, 2))
test("Расстояние сохранено", lambda: assert_equal(Express(7, 1).km, 7))
test("Самовывоз", lambda: assert_equal(Pickup(5).price(), 0))
def family():
    assert issubclass(Express, Delivery) and issubclass(Pickup, Delivery), "нужны наследники Delivery"
test("Это наследники", family)
def uses_super():
    old = Delivery.price
    Delivery.price = lambda self: 7
    try:
        assert_equal(Express(1, 1).price(), 14, "цена должна считаться от родительской")
    finally:
        Delivery.price = old
test("Цена считается от родителя", uses_super)
