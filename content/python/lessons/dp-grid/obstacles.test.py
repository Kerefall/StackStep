test("Свободный склад", lambda: assert_equal(count_paths(["....", "....", "...."]), 10))
test("Стеллаж в середине", lambda: assert_equal(count_paths(["...", ".#.", "..."]), 2))
test("Проход перекрыт", lambda: assert_equal(count_paths([".#", "#."]), 0))
test("Занят старт", lambda: assert_equal(count_paths(["#.", ".."]), 0))
test("Занят финиш", lambda: assert_equal(count_paths(["..", ".#"]), 0))
test("Одна клетка", lambda: assert_equal(count_paths(["."]), 1))
def big():
    n = 100
    a = [1] * n
    for _ in range(n - 1):
        for c in range(1, n):
            a[c] += a[c - 1]
    assert_equal(count_paths(["." * n] * n), a[-1])
test("Склад 100 на 100", big)
