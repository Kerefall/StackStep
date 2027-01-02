def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Из new", lambda: assert_equal(next_status("new"), "paid"))
test("Из paid", lambda: assert_equal(next_status("paid"), "sent"))
test("Из sent", lambda: assert_equal(next_status("sent"), None))
test("Неизвестный", lambda: _check_raises(ValueError, lambda: next_status("lost")))
test("Набор значений", lambda: assert_equal(get_args(Status), ("new", "paid", "sent")))
