def t0():
    assert_equal(drop_empty({"чай": 0, "кофе": 3, "сахар": 0}), {"кофе": 3})


test("удаляет пустые", t0)

def t1():
    d = {"чай": 0}
    drop_empty(d)
    assert_equal(d, {})


test("меняет тот же словарь", t1)

def t2():
    assert_equal(drop_empty({"мёд": 1}), {"мёд": 1})


test("нечего удалять", t2)
