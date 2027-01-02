line = {"А": ["Б"], "Б": ["А", "В"], "В": ["Б"], "Я": []}
test("Два перегона", lambda: assert_equal(hops(line, "А", "В"), 2))
test("Та же станция", lambda: assert_equal(hops(line, "Б", "Б"), 0))
test("Пути нет", lambda: assert_equal(hops(line, "А", "Я"), -1))
ring = {i: [(i - 1) % 10, (i + 1) % 10] for i in range(10)}
test("Кольцо в обе стороны", lambda: assert_equal(hops(ring, 0, 8), 2))
def big():
    n = 40
    grid = {(r, c): [(r + dr, c + dc) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= r + dr < n and 0 <= c + dc < n] for r in range(n) for c in range(n)}
    assert_equal(hops(grid, (0, 0), (39, 39)), 78)
test("Большая карта 40 на 40", big)
