test("Сумма и произведение", lambda: assert_equal(rpn("3 4 + 2 *"), 14))
test("Порядок вычитания", lambda: assert_equal(rpn("10 2 -"), 8))
test("Одно число", lambda: assert_equal(rpn("-5"), -5))
test("Длинная запись", lambda: assert_equal(rpn("1 2 3 * +"), 7))
