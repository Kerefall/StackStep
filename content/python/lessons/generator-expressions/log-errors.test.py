test("Две ошибки", lambda: assert_equal(error_chars(["ERROR диск", "INFO старт", "ERROR сеть"]), 20))
test("Ошибок нет", lambda: assert_equal(error_chars(["INFO ERROR"]), 0))
test("Итератор", lambda: assert_equal(error_chars(iter(["ERROR"])), 5))
test("Пусто", lambda: assert_equal(error_chars([]), 0))
