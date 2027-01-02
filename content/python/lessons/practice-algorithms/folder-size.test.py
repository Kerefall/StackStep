test("Вложенные папки", lambda: assert_equal(folder_size({"a.txt": 10, "img": {"b.png": 200, "old": {"c.png": 5}}}), 215))
test("Пустая", lambda: assert_equal(folder_size({}), 0))
test("Пустая внутри", lambda: assert_equal(folder_size({"x": {}}), 0))
