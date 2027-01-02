g = {"А": [("Б", 10), ("В", 2)], "Б": [("Г", 1)], "В": [("Б", 3)], "Г": [], "Я": []}
test("Объезд быстрее", lambda: assert_equal(travel_time(g, "А", "Б"), 5))
test("До конца", lambda: assert_equal(travel_time(g, "А", "Г"), 6))
test("Старт и есть цель", lambda: assert_equal(travel_time(g, "В", "В"), 0))
test("Пути нет", lambda: assert_equal(travel_time(g, "А", "Я"), -1))
def big():
    n = 50
    grid = {(r, c): [] for r in range(n) for c in range(n)}
    for r in range(n):
        for c in range(n):
            if r + 1 < n:
                grid[r, c].append(((r + 1, c), 1))
            if c + 1 < n:
                grid[r, c].append(((r, c + 1), 1))
    assert_equal(travel_time(grid, (0, 0), (49, 49)), 98)
test("Большая сетка улиц", big)
