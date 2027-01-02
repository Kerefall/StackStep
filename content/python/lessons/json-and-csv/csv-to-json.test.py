test("Две строки", lambda: assert_equal(json.loads(convert("name,price\nчай,90\nкофе,250\n")), [{"name": "чай", "price": 90}, {"name": "кофе", "price": 250}]))
test("Запятая в кавычках", lambda: assert_equal(json.loads(convert('name,price\n"сыр, 200 г",310\n')), [{"name": "сыр, 200 г", "price": 310}]))
test("Только заголовок", lambda: assert_equal(json.loads(convert("name,price\n")), []))
def readable():
    assert "чай" in convert("name,price\nчай,90\n"), "русские буквы превратились в коды"
test("Читаемые буквы", readable)
