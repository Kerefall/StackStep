def make():
    app = App()
    @app.get("/")
    def index():
        return "главная"
    @app.get("/books/<id>")
    def book(id):
        return f"книга {id}"
    return app
test("Простой путь", lambda: assert_equal(make().handle("/"), (200, "главная")))
test("С параметром", lambda: assert_equal(make().handle("/books/7"), (200, "книга 7")))
test("Не найдено", lambda: assert_equal(make().handle("/users"), (404, "не найдено")))
test("Лишняя часть", lambda: assert_equal(make().handle("/books/7/edit"), (404, "не найдено")))
