test("Три цифры", lambda: assert_equal(digit_sum(472), 13))
test("Одна цифра", lambda: assert_equal(digit_sum(7), 7))
test("Ноль", lambda: assert_equal(digit_sum(0), 0))
test("Нули внутри", lambda: assert_equal(digit_sum(10002), 3))
