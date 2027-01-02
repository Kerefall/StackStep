def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Через 29 февраля", lambda: assert_equal(days_between("28.02.2024", "01.03.2024"), 2))
test("Обычный год", lambda: assert_equal(days_between("28.02.2025", "01.03.2025"), 1))
test("Тот же день", lambda: assert_equal(days_between("05.05.2025", "05.05.2025"), 0))
test("Назад", lambda: assert_equal(days_between("10.01.2025", "01.01.2025"), -9))
test("Невозможная дата", lambda: _check_raises(ValueError, lambda: days_between("30.02.2025", "01.03.2025")))
