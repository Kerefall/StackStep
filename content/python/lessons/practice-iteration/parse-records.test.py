test("Разный мусор", lambda: assert_equal(list(read_sales(["# отчёт", "Омск;100", "", "Тверь;много", "Томск"])), [("Омск", 100)]))
test("Переносы строк", lambda: assert_equal(list(read_sales(["Омск;1\n", "Тверь;2\n"])), [("Омск", 1), ("Тверь", 2)]))
test("Пусто", lambda: assert_equal(list(read_sales([])), []))
