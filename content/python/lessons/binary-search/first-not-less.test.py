test("Повторы", lambda: assert_equal(first_from([100, 200, 200, 500], 200), 1))
test("Нет подходящих", lambda: assert_equal(first_from([100, 200], 300), -1))
test("Подходит первая", lambda: assert_equal(first_from([5, 6], 1), 0))
test("Между значениями", lambda: assert_equal(first_from([1, 4, 9], 5), 2))
test("Пусто", lambda: assert_equal(first_from([], 1), -1))
def few():
    class Spy(list):
        reads = 0
        def __getitem__(self, i):
            Spy.reads += 1
            return super().__getitem__(i)
        def __iter__(self):
            raise AssertionError("не перебирайте весь список")
    assert_equal(first_from(Spy(range(100000)), 77777), 77777)
    assert Spy.reads <= 60, f"слишком много обращений: {Spy.reads}"
test("Мало обращений", few)
