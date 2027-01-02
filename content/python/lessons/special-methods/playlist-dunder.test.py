test("Длина", lambda: assert_equal(len(Playlist(["a", "b"])), 2))
test("Есть песня", lambda: assert_equal("a" in Playlist(["a"]), True))
test("Нет песни", lambda: assert_equal("z" in Playlist(["a"]), False))
test("По индексу", lambda: assert_equal(Playlist(["a", "b"])[1], "b"))
test("Вывод", lambda: assert_equal(repr(Playlist(["a", "b"])), "Playlist(2)"))
def add():
    a = Playlist(["a"])
    b = Playlist(["b", "c"])
    c = a + b
    assert_equal(type(c), Playlist)
    assert_equal([c[0], c[1], c[2]], ["a", "b", "c"])
    assert_equal(len(a), 1, "первый плейлист изменился")
test("Сложение", add)
