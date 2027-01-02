_GoodCart = Cart
def run_tests(cls):
    global Cart
    Cart = cls
    try:
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(CartTest)
        return suite.run(unittest.TestResult())
    finally:
        Cart = _GoodCart
def good():
    result = run_tests(_GoodCart)
    assert result.testsRun >= 3, "нужно не меньше трёх тестов"
    assert result.wasSuccessful(), "тесты не проходят на верной корзине"
test("Верная корзина", good)
def broken_sum():
    class Broken(_GoodCart):
        def total(self):
            return self.prices[-1] if self.prices else 0
    assert not run_tests(Broken).wasSuccessful(), "ошибка в сумме не замечена"
test("Сумма сломана", broken_sum)
def broken_check():
    class Broken(_GoodCart):
        def add(self, price):
            self.prices.append(price)
    assert not run_tests(Broken).wasSuccessful(), "пропавшая проверка цены не замечена"
test("Проверка цены пропала", broken_check)
