def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


def make(fails):
    state = {"calls": 0}
    def action():
        state["calls"] += 1
        if state["calls"] <= fails:
            raise ConnectionError("нет сети")
        return "ответ"
    return action, state
def third():
    action, state = make(2)
    assert_equal(retry(action, 3), "ответ")
    assert_equal(state["calls"], 3, "число вызовов")
test("Успех с третьей попытки", third)
def once():
    action, state = make(0)
    assert_equal(retry(action, 5), "ответ")
    assert_equal(state["calls"], 1, "лишние вызовы после успеха")
test("Сразу успех", once)
def never():
    action, state = make(10)
    try:
        retry(action, 2)
    except ConnectionError:
        assert_equal(state["calls"], 2, "число вызовов")
        return
    raise AssertionError("ConnectionError должен выйти наружу")
test("Все попытки неудачны", never)
test("Другая ошибка не повторяется", lambda: _check_raises(ValueError, lambda: retry(lambda: int("x"), 3)))
