test("На два", lambda: assert_equal(rotate([1, 2, 3, 4, 5], 2), [4, 5, 1, 2, 3]))
test("Ноль", lambda: assert_equal(rotate([1, 2], 0), [1, 2]))
test("Больше длины", lambda: assert_equal(rotate([1, 2, 3], 4), [3, 1, 2]))
test("Пустой", lambda: assert_equal(rotate([], 3), []))
