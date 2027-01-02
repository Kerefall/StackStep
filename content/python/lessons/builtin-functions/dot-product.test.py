test("Два товара", lambda: assert_equal(cart_total([100, 50], [2, 3]), 350))
test("Нулевое количество", lambda: assert_equal(cart_total([10, 20], [0, 1]), 20))
test("Пустая корзина", lambda: assert_equal(cart_total([], []), 0))
