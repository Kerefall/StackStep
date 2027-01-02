test("Два года", lambda: assert_equal(find_years("С 1998 по 2004 год, 12 глав"), [1998, 2004]))
test("Нет годов", lambda: assert_equal(find_years("глава 12"), []))
test("Год в начале", lambda: assert_equal(find_years("2025"), [2025]))
