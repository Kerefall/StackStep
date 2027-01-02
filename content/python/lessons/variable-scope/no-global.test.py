test("Обычная прибавка", lambda: assert_equal(add_points(40, 25), 65))
test("Не больше ста", lambda: assert_equal(add_points(90, 25), 100))
test("Ровно сто", lambda: assert_equal(add_points(70, 30), 100))
test("Ноль", lambda: assert_equal(add_points(0, 0), 0))
