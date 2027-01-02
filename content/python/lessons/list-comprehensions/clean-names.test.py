test("Разный регистр", lambda: assert_equal(clean(["  оля", "ЯН ", "  "]), ["Оля", "Ян"]))
test("Пустой список", lambda: assert_equal(clean([]), []))
test("Только пустые", lambda: assert_equal(clean(["", " "]), []))
