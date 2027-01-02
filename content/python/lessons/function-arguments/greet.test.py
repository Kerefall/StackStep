test("По умолчанию", lambda: assert_equal(greet("Оля"), "Привет, Оля!"))
test("Своё приветствие", lambda: assert_equal(greet("Оля", greeting="Добрый день"), "Добрый день, Оля!"))
test("Громко", lambda: assert_equal(greet("Ян", loud=True), "ПРИВЕТ, ЯН!"))
test("По порядку", lambda: assert_equal(greet("Ян", "Салют", True), "САЛЮТ, ЯН!"))
