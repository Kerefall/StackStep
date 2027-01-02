g = {"А": ["Б", "Д"], "Б": ["А", "В"], "В": ["Б", "Г"], "Г": ["В", "Д"], "Д": ["А", "Г"], "Я": []}
test("Короткая сторона кольца", lambda: assert_equal(route(g, "А", "Г"), ["А", "Д", "Г"]))
test("Соседи", lambda: assert_equal(route(g, "В", "Б"), ["В", "Б"]))
test("Та же станция", lambda: assert_equal(route(g, "А", "А"), ["А"]))
test("Пути нет", lambda: assert_equal(route(g, "А", "Я"), []))
def big():
    n = 3000
    line = {i: [j for j in (i - 1, i + 1) if 0 <= j < n] for i in range(n)}
    assert_equal(route(line, 0, n - 1), list(range(n)))
test("Длинная ветка", big)
