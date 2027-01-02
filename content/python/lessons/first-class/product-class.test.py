test("Название", lambda: assert_equal(Product("лампа", 900).name, "лампа"))
test("Цена", lambda: assert_equal(Product("лампа", 900).price, 900))
test("Количество по умолчанию", lambda: assert_equal(Product("лампа", 900).count, 0))
test("Своё количество", lambda: assert_equal(Product("стол", 5000, 3).count, 3))
def separate():
    a = Product("a", 1)
    b = Product("b", 2)
    a.count = 7
    assert_equal(b.count, 0)
test("Объекты независимы", separate)
