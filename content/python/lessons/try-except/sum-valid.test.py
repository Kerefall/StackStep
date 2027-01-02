test("Ошибка в середине", lambda: assert_equal(sum_valid(["10", "нет данных", "2.5"]), 12.5))
test("Всё верно", lambda: assert_equal(sum_valid(["1", "2"]), 3))
test("Ничего подходящего", lambda: assert_equal(sum_valid(["a", ""]), 0))
test("Пустой список", lambda: assert_equal(sum_valid([]), 0))
