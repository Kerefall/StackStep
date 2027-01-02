def check(data, swaps):
    items = list(data)
    got = selection_sort(items)
    assert_equal(items, sorted(data))
    assert_equal(got, swaps, "число обменов")
test("Два обмена", lambda: check([3, 1, 2], 2))
test("Уже по порядку", lambda: check([1, 2, 3], 0))
test("Повторы", lambda: check([2, 2, 1], 1))
test("Пустой", lambda: check([], 0))
