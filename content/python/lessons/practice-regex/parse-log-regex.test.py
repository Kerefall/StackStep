test("Обычная строка", lambda: assert_equal(parse("192.168.0.5 GET /books/12 200 34ms"), {"ip": "192.168.0.5", "method": "GET", "path": "/books/12", "status": 200, "ms": 34}))
test("Корень и перенос строки", lambda: assert_equal(parse("10.0.0.1 POST / 404 1ms\n"), {"ip": "10.0.0.1", "method": "POST", "path": "/", "status": 404, "ms": 1}))
test("Не подходит", lambda: assert_equal(parse("сервер запущен"), None))
