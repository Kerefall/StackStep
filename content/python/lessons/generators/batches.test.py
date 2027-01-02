test("Неполная последняя", lambda: assert_equal(list(batches([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]]))
test("Делится ровно", lambda: assert_equal(list(batches("абвг", 2)), [["а", "б"], ["в", "г"]]))
test("Пусто", lambda: assert_equal(list(batches([], 3)), []))
test("Порция больше данных", lambda: assert_equal(list(batches([1], 10)), [[1]]))
def lazy():
    def endless():
        n = 0
        while n < 100000:
            n += 1
            yield n
        raise AssertionError("генератор читает весь источник сразу")
    assert_equal(next(batches(endless(), 3)), [1, 2, 3])
test("Читает по требованию", lazy)
