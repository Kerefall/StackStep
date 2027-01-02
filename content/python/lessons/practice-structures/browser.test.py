def walk():
    b = Browser("a")
    b.visit("b")
    b.visit("c")
    assert_equal([b.back(), b.back(), b.back(), b.forward()], ["b", "a", "a", "b"])
test("Назад и вперёд", walk)
def erase():
    b = Browser("a")
    b.visit("b")
    b.back()
    b.visit("c")
    assert_equal(b.forward(), "c")
    assert_equal(b.back(), "a")
test("Новая страница стирает путь вперёд", erase)
