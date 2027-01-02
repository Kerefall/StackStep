import datetime as _dt
test("Обычная строка", lambda: assert_equal(parse_line("2025-03-01 ERROR нет места на диске\n"), {"date": _dt.date(2025, 3, 1), "level": "ERROR", "message": "нет места на диске"}))
test("Мало частей", lambda: assert_equal(parse_line("2025-03-01 ERROR"), None))
test("Невозможная дата", lambda: assert_equal(parse_line("2025-02-30 INFO запуск"), None))
test("Пустая строка", lambda: assert_equal(parse_line(""), None))
