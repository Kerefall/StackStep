test("Слияние", lambda: assert_equal(merge([1, 4, 9], [2, 3]), [1, 2, 3, 4, 9]))
test("Один пустой", lambda: assert_equal(merge([], [1]), [1]))
test("Сортировка", lambda: assert_equal(merge_sort([5, 2, 8, 1]), [1, 2, 5, 8]))
test("Повторы", lambda: assert_equal(merge_sort([3, 1, 3]), [1, 3, 3]))
test("Пустой список", lambda: assert_equal(merge_sort([]), []))
def original():
    data = [2, 1]
    merge_sort(data)
    assert_equal(data, [2, 1], "исходный список изменился")
test("Исходный список цел", original)
