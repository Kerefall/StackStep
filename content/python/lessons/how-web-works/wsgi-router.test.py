def ask(path):
    got = []
    body = b"".join(app({"PATH_INFO": path, "REQUEST_METHOD": "GET"}, lambda status, headers: got.append(status)))
    return got, body.decode()
test("Главная", lambda: assert_equal(ask("/"), (["200 OK"], "Главная")))
test("О нас", lambda: assert_equal(ask("/about"), (["200 OK"], "О нас")))
test("Неизвестная", lambda: assert_equal(ask("/x"), (["404 Not Found"], "Нет такой страницы")))
