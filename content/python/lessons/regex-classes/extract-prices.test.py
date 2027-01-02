test("Две цены", lambda: assert_equal(extract_prices("Стол 1500 руб, стул 700руб, 2 полки"), [1500, 700]))
test("Несколько пробелов", lambda: assert_equal(extract_prices("итого 99   руб."), [99]))
test("Цен нет", lambda: assert_equal(extract_prices("2 полки, 3 стула"), []))
