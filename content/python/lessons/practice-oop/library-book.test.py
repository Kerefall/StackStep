def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


def cycle():
    b = Book("Дюна", "Герберт")
    b.take()
    assert_equal(b.available, False)
    b.give_back()
    assert_equal(b.available, True)
test("Взять и вернуть", cycle)
test("Взять выданную", lambda: _check_raises(RuntimeError, lambda: Book("x", "y", False).take()))
test("Вернуть лишний раз", lambda: _check_raises(RuntimeError, lambda: Book("x", "y").give_back()))
