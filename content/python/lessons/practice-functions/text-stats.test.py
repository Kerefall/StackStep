test("Фраза", lambda: assert_equal(text_stats("кот спит на диване"), {"words": 4, "longest": "диване", "avg": 3.8}))
test("Пустой текст", lambda: assert_equal(text_stats(""), {"words": 0, "longest": "", "avg": 0}))
test("Только пробелы", lambda: assert_equal(text_stats("   "), {"words": 0, "longest": "", "avg": 0}))
test("Равная длина", lambda: assert_equal(text_stats("дом кот"), {"words": 2, "longest": "дом", "avg": 3.0}))
