test("Скидка 10%", lambda: assert_equal(with_discount([{"name": "чай", "price": 200}], 10), [{"name": "чай", "price": 180.0}]))
def untouched():
    cart = [{"name": "чай", "price": 200}]
    with_discount(cart, 50)
    assert_equal(cart, [{"name": "чай", "price": 200}], "исходная корзина")
test("Исходные данные целы", untouched)
test("Пустая корзина", lambda: assert_equal(with_discount([], 5), []))
