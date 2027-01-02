def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Письмо", lambda: assert_equal(Email("a@b.ru").send("привет"), "письмо на a@b.ru: привет"))
test("Смс обрезано", lambda: assert_equal(Sms("112").send("очень длинный текст"), "смс на 112: очень длин"))
test("Рассылка", lambda: assert_equal(notify_all([Sms("1"), Email("x")], "да"), ["смс на 1: да", "письмо на x: да"]))
test("Абстрактный класс не создаётся", lambda: _check_raises(TypeError, lambda: Notifier()))
def stranger():
    class Pigeon:
        def send(self, text):
            return "голубь"
    assert_equal(notify_all([Pigeon()], "x"), ["голубь"])
test("Подойдёт любой объект с send", stranger)
