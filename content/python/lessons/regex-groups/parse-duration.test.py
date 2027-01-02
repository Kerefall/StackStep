def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Часы и минуты", lambda: assert_equal(to_seconds("1h20m"), 4800))
test("Только минуты", lambda: assert_equal(to_seconds("45m"), 2700))
test("Только часы", lambda: assert_equal(to_seconds("2h"), 7200))
test("Мусор в конце", lambda: _check_raises(ValueError, lambda: to_seconds("2hx")))
test("Пустая строка", lambda: _check_raises(ValueError, lambda: to_seconds("")))
test("Обратный порядок", lambda: _check_raises(ValueError, lambda: to_seconds("5m1h")))
