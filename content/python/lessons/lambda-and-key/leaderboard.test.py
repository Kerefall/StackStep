test("Ничья по очкам", lambda: assert_equal(leaderboard([("Ян", 50), ("Оля", 80), ("Ася", 50)]), ["Оля", "Ася", "Ян"]))
test("Один игрок", lambda: assert_equal(leaderboard([("Ким", 0)]), ["Ким"]))
test("Пусто", lambda: assert_equal(leaderboard([]), []))
def check_input():
    data = [("Б", 1), ("А", 2)]
    leaderboard(data)
    assert_equal(data, [("Б", 1), ("А", 2)], "исходный список не должен меняться")
test("Исходный список цел", check_input)
