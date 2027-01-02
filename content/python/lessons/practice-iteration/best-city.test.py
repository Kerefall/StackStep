test("Сумма важнее отдельной продажи", lambda: assert_equal(best_city([("Омск", 100), ("Тверь", 150), ("Омск", 70)]), "Омск"))
test("Генератор на входе", lambda: assert_equal(best_city(x for x in [("Ялта", 1)]), "Ялта"))
test("Нет продаж", lambda: assert_equal(best_city([]), None))
