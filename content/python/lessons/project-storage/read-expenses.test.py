_lines = ["# март\n", "2025-03-02;еда;450;обед\n", "\n", "плохо\n", "2025-03-01;дом;90\n"]
test("Записи", lambda: assert_equal([e.amount for e in read(_lines)[0]], [450, 90]))
test("Ошибки с номерами", lambda: assert_equal(read(_lines)[1], ["строка 4: нужны дата, категория и сумма"]))
test("Две ошибки", lambda: assert_equal(len(read(["x", "y"])[1]), 2))
test("Сохранение по дате", lambda: assert_equal(dump(read(_lines)[0]), "2025-03-01;дом;90;\n2025-03-02;еда;450;обед\n"))
test("Пусто", lambda: assert_equal((read([]), dump([])), (([], []), "")))
def round_trip():
    items = read(_lines)[0]
    again, errors = read(dump(items).splitlines())
    assert_equal(errors, [])
    assert_equal(sorted(again, key=lambda e: e.day), sorted(items, key=lambda e: e.day))
test("Сохранили и прочитали", round_trip)
