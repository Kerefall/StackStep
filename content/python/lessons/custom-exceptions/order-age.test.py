def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Верная заявка", lambda: assert_equal(check_order({"item": "лампа", "count": 2}), True))
test("Нет товара", lambda: _check_raises(InvalidOrder, lambda: check_order({"count": 2})))
test("Пустое название", lambda: _check_raises(InvalidOrder, lambda: check_order({"item": "", "count": 2})))
test("Ноль штук", lambda: _check_raises(InvalidOrder, lambda: check_order({"item": "лампа", "count": 0})))
test("Нет количества", lambda: _check_raises(InvalidOrder, lambda: check_order({"item": "лампа"})))
