def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


def make():
    lib = Library()
    lib.add(Book("Солярис", "Лем"))
    lib.add(Book("Эдем", "Лем"))
    lib.add(Book("Мы", "Замятин"))
    lib.add(Book("Мы", "Замятин"))
    return lib
test("Число книг", lambda: assert_equal(len(make()), 4))
test("Поиск", lambda: assert_equal(make().find("Лем"), ["Солярис", "Эдем"]))
test("Неизвестный автор", lambda: assert_equal(make().find("Никто"), []))
def two_copies():
    lib = make()
    first = lib.take("Мы")
    second = lib.take("Мы")
    assert first is not second, "выдан тот же экземпляр"
    assert_equal(first.available, False)
    try:
        lib.take("Мы")
    except LookupError:
        return
    raise AssertionError("третий экземпляр выдать нельзя")
test("Два экземпляра", two_copies)
test("Нет книги", lambda: _check_raises(LookupError, lambda: make().take("Дюна")))
