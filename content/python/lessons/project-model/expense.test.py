def _check_raises(exc, fn):
    try:
        fn()
    except exc:
        return
    except Exception as e:
        raise AssertionError(f"ожидалось исключение {exc.__name__}, получено {type(e).__name__}")
    raise AssertionError(f"ожидалось исключение {exc.__name__}, но его не было")


test("Полная строка", lambda: assert_equal(Expense.parse("2025-03-01; Еда ;450;обед"), Expense(date(2025, 3, 1), "еда", 450, "обед")))
test("Без примечания", lambda: assert_equal(Expense.parse("2025-03-01;еда;450").note, ""))
test("Точка с запятой в примечании", lambda: assert_equal(Expense.parse("2025-03-01;еда;450;суп; чай").note, "суп; чай"))
test("Мало частей", lambda: _check_raises(ValueError, lambda: Expense.parse("2025-03-01;еда")))
test("Плохая дата", lambda: _check_raises(ValueError, lambda: Expense.parse("2025-02-30;еда;5")))
test("Плохая сумма", lambda: _check_raises(ValueError, lambda: Expense.parse("2025-03-01;еда;много")))
test("Ноль", lambda: _check_raises(ValueError, lambda: Expense.parse("2025-03-01;еда;0")))
test("Пустая категория", lambda: _check_raises(ValueError, lambda: Expense.parse("2025-03-01; ;5")))
def frozen():
    e = Expense.parse("2025-03-01;еда;450")
    try:
        e.amount = 1
    except AttributeError:
        return
    raise AssertionError("запись должна быть неизменяемой")
test("Неизменяемая", frozen)
