def make(fails, times):
    state = {"n": 0}
    @retry(times)
    def load(x):
        state["n"] += 1
        if state["n"] <= fails:
            raise ConnectionError("сбой")
        return x * 2
    return load, state
def ok():
    load, state = make(2, 3)
    assert_equal(load(5), 10)
    assert_equal(state["n"], 3)
    assert_equal(load.__name__, "load")
test("Успех с третьей попытки", ok)
def fail():
    load, state = make(9, 2)
    try:
        load(1)
    except ConnectionError:
        assert_equal(state["n"], 2)
        return
    raise AssertionError("ожидалось ConnectionError")
test("Попытки кончились", fail)
def other():
    calls = []
    @retry(3)
    def bad():
        calls.append(1)
        raise ValueError("x")
    try:
        bad()
    except ValueError:
        assert_equal(len(calls), 1)
        return
    raise AssertionError("ожидалось ValueError")
test("Другие ошибки не повторяются", other)
