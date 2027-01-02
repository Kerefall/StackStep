def make():
    app = Commands()
    @app.command("сумма")
    def add(a, b):
        return a + b
    return app, add
test("Вызов команды", lambda: assert_equal(make()[0].run("сумма", 2, 3), 5))
test("Неизвестная", lambda: assert_equal(make()[0].run("стоп"), "неизвестная команда: стоп"))
test("Функция осталась обычной", lambda: assert_equal(make()[1](1, 1), 2))
