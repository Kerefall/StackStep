def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Кипение воды", lambda: assert_equal(Temperature(100).fahrenheit, 212.0))
def change():
    t = Temperature(0)
    t.celsius = 10
    assert_equal(t.fahrenheit, 50.0)
test("После изменения", change)
test("Проверка при создании", lambda: _check_raises(ValueError, lambda: Temperature(-300)))
def setter():
    t = Temperature(0)
    try:
        t.celsius = -274
    except ValueError:
        assert_equal(t.celsius, 0, "старое значение должно сохраниться")
        return
    raise AssertionError("ожидалось ValueError")
test("Проверка при записи", setter)
def readonly():
    t = Temperature(0)
    try:
        t.fahrenheit = 1
    except AttributeError:
        return
    raise AssertionError("fahrenheit должно быть только для чтения")
test("Фаренгейт только для чтения", readonly)
