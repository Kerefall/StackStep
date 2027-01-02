def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Обычное снятие", lambda: assert_equal(withdraw(500, 200), 300))
test("Снять всё", lambda: assert_equal(withdraw(500, 500), 0))
test("Больше баланса", lambda: _check_raises(ValueError, lambda: withdraw(100, 101)))
test("Ноль", lambda: _check_raises(ValueError, lambda: withdraw(100, 0)))
test("Отрицательная сумма", lambda: _check_raises(ValueError, lambda: withdraw(100, -5)))
