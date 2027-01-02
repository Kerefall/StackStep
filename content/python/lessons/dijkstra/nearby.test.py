g = {"А": [("Б", 10), ("В", 2)], "Б": [("Г", 1)], "В": [("Б", 3)], "Г": []}
test("За 5 минут", lambda: assert_equal(within(g, "А", 5), ["А", "Б", "В"]))
test("За 6 минут", lambda: assert_equal(within(g, "А", 6), ["А", "Б", "В", "Г"]))
test("Только старт", lambda: assert_equal(within(g, "А", 1), ["А"]))
test("Тупик", lambda: assert_equal(within(g, "Г", 100), ["Г"]))
