test("Комментарии и условия", lambda: assert_equal(parse_requirements("# веб\nFlask>=3.0,<4\nhttpx  # запросы\n"), {"flask": ">=3.0,<4", "httpx": ""}))
test("Дефис в имени", lambda: assert_equal(parse_requirements("pytest-asyncio==1.2.0"), {"pytest-asyncio": "==1.2.0"}))
test("Пробел перед условием", lambda: assert_equal(parse_requirements("rich >= 13"), {"rich": ">= 13"}))
test("Пусто", lambda: assert_equal(parse_requirements("\n\n"), {}))
