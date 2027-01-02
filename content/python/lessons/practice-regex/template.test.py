test("Один ключ неизвестен", lambda: assert_equal(render("Привет, {name}! Код: {code}", {"name": "Оля"}), "Привет, Оля! Код: {code}"))
test("Число", lambda: assert_equal(render("{n} шт.", {"n": 5}), "5 шт."))
test("Повтор", lambda: assert_equal(render("{a}{a}", {"a": "x"}), "xx"))
test("Без меток", lambda: assert_equal(render("просто текст", {}), "просто текст"))
