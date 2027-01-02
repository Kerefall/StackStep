test("Одно расхождение", lambda: assert_equal(run_cases(len, [("кот", 3), ("да", 5)]), ["len('да') = 2, ожидалось 5"]))
test("Всё сошлось", lambda: assert_equal(run_cases(int, [("5", 5)]), []))
test("Нет случаев", lambda: assert_equal(run_cases(len, []), []))
