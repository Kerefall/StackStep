test("Три числа", lambda: assert_equal(list(running_total([5, 10, -3])), [5, 15, 12]))
test("Пусто", lambda: assert_equal(list(running_total([])), []))
def endless():
    from itertools import count, islice
    assert_equal(list(islice(running_total(iter(range(10 ** 7))), 4)), [0, 1, 3, 6])
test("По требованию", endless)
