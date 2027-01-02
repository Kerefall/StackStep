def simple():
    log = []
    with section(log, "a"):
        log.append("внутри")
    assert_equal(log, ["+a", "внутри", "-a"])
test("Обычный блок", simple)
def nested():
    log = []
    with section(log, "a"), section(log, "b"):
        pass
    assert_equal(log, ["+a", "+b", "-b", "-a"])
test("Вложенные блоки", nested)
def error():
    log = []
    try:
        with section(log, "x"):
            raise ValueError("сбой")
    except ValueError:
        assert_equal(log, ["+x", "-x"])
        return
    raise AssertionError("исключение не должно подавляться")
test("Ошибка в блоке", error)
