def success():
    log = []
    assert_equal(run(lambda: 6 / 2, log), 3.0)
    assert_equal(log, ["ok", "done"])
test("Успех", success)
def failure():
    log = []
    assert_equal(run(lambda: 1 / 0, log), None)
    assert_equal(log, ["error", "done"])
test("Деление на ноль", failure)
def other():
    log = []
    try:
        run(lambda: int("x"), log)
    except ValueError:
        assert_equal(log, ["done"])
        return
    raise AssertionError("ValueError должен пройти дальше")
test("Чужая ошибка не скрыта", other)
