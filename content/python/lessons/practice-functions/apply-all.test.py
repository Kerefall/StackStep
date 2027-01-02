test("Три шага", lambda: assert_equal(apply_all("  Кот ", str.strip, str.lower, len), 3))
test("Без функций", lambda: assert_equal(apply_all(5), 5))
test("Порядок важен", lambda: assert_equal(apply_all(3, lambda x: x + 1, lambda x: x * 10), 40))
