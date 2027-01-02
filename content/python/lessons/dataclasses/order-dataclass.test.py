def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Вид объекта", lambda: assert_equal(repr(Item("чай", 90)), "Item(name='чай', price=90, count=1)"))
test("Сумма", lambda: assert_equal(Item("чай", 90, 3).total, 270))
test("Равенство", lambda: assert_equal(Item("a", 1) == Item("a", 1), True))
test("Отрицательная цена", lambda: _check_raises(ValueError, lambda: Item("a", -1)))
test("Бесплатно можно", lambda: assert_equal(Item("a", 0).total, 0))
