test("Оба раздела", lambda: assert_equal(all_dependencies('[project]\ndependencies = ["httpx"]\n[dependency-groups]\ndev = ["ruff"]'), ["httpx", "ruff"]))
test("Повторы в группах", lambda: assert_equal(all_dependencies('[dependency-groups]\na = ["x", "y"]\nb = ["x"]'), ["x", "y"]))
test("Пустой файл", lambda: assert_equal(all_dependencies(""), []))
test("Без зависимостей", lambda: assert_equal(all_dependencies('[project]\nname = "a"'), []))
