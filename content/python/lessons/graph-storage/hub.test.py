test("Один узел впереди", lambda: assert_equal(hub({"А": ["Б"], "Б": ["А", "В"], "В": ["Б"]}), "Б"))
test("Ничья по алфавиту", lambda: assert_equal(hub({"Г": ["Д"], "Д": ["Г"]}), "Г"))
test("Без связей", lambda: assert_equal(hub({"Я": [], "А": []}), "А"))
test("Пустой граф", lambda: assert_equal(hub({}), None))
