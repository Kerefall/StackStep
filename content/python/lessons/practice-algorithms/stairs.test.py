test("Три ступени", lambda: assert_equal(ways(3), 3))
test("Ноль", lambda: assert_equal(ways(0), 1))
test("Десять", lambda: assert_equal(ways(10), 89))
test("Девяносто", lambda: assert_equal(ways(90), 4660046610375530309))
