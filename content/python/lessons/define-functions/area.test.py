test("Целые стороны", lambda: assert_equal(room_area(3, 4), 12))
test("Дробная сторона", lambda: assert_equal(room_area(2.5, 2), 5.0))
test("Нулевая ширина", lambda: assert_equal(room_area(0, 7), 0))
