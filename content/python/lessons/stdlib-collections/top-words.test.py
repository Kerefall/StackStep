test("Два слова", lambda: assert_equal(top_words("Да нет да может нет да", 2), ["да", "нет"]))
test("Ничья", lambda: assert_equal(top_words("б а б а в", 2), ["б", "а"]))
test("Слов меньше n", lambda: assert_equal(top_words("раз", 5), ["раз"]))
test("Пустой текст", lambda: assert_equal(top_words("", 3), []))
