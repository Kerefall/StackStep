def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


def make():
    @positive
    def area(a, b):
        return a * b
    return area
test("Всё верно", lambda: assert_equal(make()(2, 3), 6))
test("Ноль", lambda: _check_raises(ValueError, lambda: make()(0, 3)))
test("Именованный аргумент", lambda: _check_raises(ValueError, lambda: make()(2, b=-1)))
test("Имя сохранено", lambda: assert_equal(make().__name__, "area"))
