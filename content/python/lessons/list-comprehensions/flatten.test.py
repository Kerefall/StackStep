test("Разная длина", lambda: assert_equal(flatten([[1, 2], [3], []]), [1, 2, 3]))
test("Пустая таблица", lambda: assert_equal(flatten([]), []))
test("Строки внутри", lambda: assert_equal(flatten([["аб"], ["в"]]), ["аб", "в"]))
