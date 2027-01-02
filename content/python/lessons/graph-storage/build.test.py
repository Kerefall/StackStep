test("Обе стороны", lambda: assert_equal(build_graph(["А", "Б", "В"], [("А", "Б"), ("В", "Б")]), {"А": ["Б"], "Б": ["А", "В"], "В": ["Б"]}))
test("Повторы дорог", lambda: assert_equal(build_graph(["А", "Б"], [("Б", "А"), ("А", "Б")]), {"А": ["Б"], "Б": ["А"]}))
test("Станция без дорог", lambda: assert_equal(build_graph(["А"], []), {"А": []}))
test("Пусто", lambda: assert_equal(build_graph([], []), {}))
