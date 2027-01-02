_data = [Sale("Омск", 5), Sale("Тверь", 9), Sale("Омск", 4), Sale("Ялта", 1), Sale("Анапа", 1)]
test("Лучшие три", lambda: assert_equal(report(_data), [("Омск", 9), ("Тверь", 9), ("Анапа", 1)]))
test("Один город", lambda: assert_equal(report(_data, 1), [("Омск", 9)]))
test("Нет продаж", lambda: assert_equal(report([]), []))
test("Аннотация результата", lambda: assert_equal(report.__annotations__.get("return"), list[tuple[str, int]]))
