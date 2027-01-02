test("Есть пара", lambda: assert_equal(gift_pair([300, 500, 200, 700], 900), (200, 700)))
test("Один элемент дважды брать нельзя", lambda: assert_equal(gift_pair([450, 100], 900), None))
test("Две одинаковые цены", lambda: assert_equal(gift_pair([450, 450], 900), (450, 450)))
test("Мало товаров", lambda: assert_equal(gift_pair([900], 900), None))
