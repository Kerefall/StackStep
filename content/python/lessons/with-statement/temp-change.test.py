def old_value():
    s = {"lang": "ru"}
    with Override(s, "lang", "en"):
        assert_equal(s["lang"], "en")
    assert_equal(s, {"lang": "ru"})
test("Старое значение вернулось", old_value)
def new_key():
    s = {}
    with Override(s, "debug", True):
        assert_equal(s, {"debug": True})
    assert_equal(s, {})
test("Нового ключа не осталось", new_key)
def none_value():
    s = {"x": None}
    with Override(s, "x", 1):
        pass
    assert_equal(s, {"x": None})
test("Старое значение None", none_value)
def on_error():
    s = {"a": 1}
    try:
        with Override(s, "a", 2):
            raise KeyError("сбой")
    except KeyError:
        assert_equal(s, {"a": 1})
        return
    raise AssertionError("исключение не должно подавляться")
test("При ошибке", on_error)
