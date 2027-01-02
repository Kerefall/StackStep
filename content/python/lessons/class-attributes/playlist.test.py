def songs():
    a = Playlist("утро")
    b = Playlist("вечер")
    a.add("один")
    assert_equal(a.songs, ["один"])
    assert_equal(b.songs, [], "второй плейлист")
test("Списки независимы", songs)
def counter():
    before = Playlist.created
    Playlist("x")
    Playlist("y")
    assert_equal(Playlist.created - before, 2)
test("Общий счётчик", counter)
