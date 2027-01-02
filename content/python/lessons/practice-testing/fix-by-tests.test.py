def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Первая", lambda: assert_equal(paginate([1, 2, 3, 4, 5], 1, 2), [1, 2]))
test("Вторая", lambda: assert_equal(paginate([1, 2, 3, 4, 5], 2, 2), [3, 4]))
test("Неполная", lambda: assert_equal(paginate([1, 2, 3, 4, 5], 3, 2), [5]))
test("За пределами", lambda: assert_equal(paginate([1, 2], 9, 2), []))
test("Нулевая страница", lambda: _check_raises(ValueError, lambda: paginate([1, 2], 0, 2)))
