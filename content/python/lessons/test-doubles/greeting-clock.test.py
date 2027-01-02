from unittest.mock import Mock as _Mock
test("Утро", lambda: assert_equal(hello("Ян", lambda: 11), "Доброе утро, Ян"))
test("Полдень", lambda: assert_equal(hello("Ян", lambda: 12), "Добрый день, Ян"))
test("Граница дня", lambda: assert_equal(hello("Ян", lambda: 17), "Добрый день, Ян"))
test("Вечер", lambda: assert_equal(hello("Ян", lambda: 18), "Добрый вечер, Ян"))
def once():
    clock = _Mock(return_value=20)
    hello("Ян", clock)
    assert_equal(clock.call_count, 1, "число вызовов")
test("Один вызов часов", once)
