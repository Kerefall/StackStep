def t0():
    assert_equal(add_item("хлеб"), ["хлеб"])
    assert_equal(add_item("сыр"), ["сыр"])


test("новая корзина каждый раз", t0)

def t1():
    mine = ["чай"]
    assert_equal(add_item("мёд", mine), ["чай", "мёд"])
    assert_equal(mine, ["чай", "мёд"])


test("своя корзина", t1)

def t2():
    mine = []
    add_item("соль", mine)
    assert_equal(mine, ["соль"])


test("пустая своя корзина", t2)
