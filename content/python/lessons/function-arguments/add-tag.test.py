test("Первый вызов", lambda: assert_equal(add_tag("a"), ["a"]))
test("Второй вызов не помнит первый", lambda: assert_equal(add_tag("b"), ["b"]))
test("Свой список", lambda: assert_equal(add_tag("c", ["x"]), ["x", "c"]))
def check_same():
    mine = []
    add_tag("z", mine)
    assert_equal(mine, ["z"], "пустой переданный список тоже нужно дополнить")
test("Переданный пустой список", check_same)
