def order():
    h = Hospital()
    h.add("Ян", 3)
    h.add("Ася", 1)
    h.add("Лев", 2)
    assert_equal([h.next(), h.next(), h.next()], ["Ася", "Лев", "Ян"])
test("По срочности", order)
def ties():
    h = Hospital()
    h.add("Ян", 1)
    h.add("Ася", 1)
    assert_equal([h.next(), h.next()], ["Ян", "Ася"])
test("Равная срочность", ties)
test("Никого нет", lambda: assert_equal(Hospital().next(), None))
