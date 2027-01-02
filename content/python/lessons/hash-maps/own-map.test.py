def basic():
    m = HashMap()
    m.set("a", 1)
    m.set("b", 2)
    assert_equal((m.get("a"), m.get("b"), m.get("c"), m.get("c", 0)), (1, 2, None, 0))
test("Запись и чтение", basic)
def replace():
    m = HashMap()
    m.set("a", 1)
    m.set("a", 5)
    assert_equal(m.get("a"), 5)
    assert_equal(sum(len(b) for b in m.buckets), 1, "число пар")
test("Замена", replace)
def collision():
    m = HashMap(size=1)
    for i in range(5):
        m.set(i, i * 10)
    assert_equal([m.get(i) for i in range(5)], [0, 10, 20, 30, 40])
test("Все ключи в одной ячейке", collision)
def placement():
    m = HashMap(size=4)
    m.set(6, "x")
    assert_equal(len(m.buckets[2]), 1, "ключ 6 должен лежать в ячейке 2")
test("Ячейка выбрана по хешу", placement)
