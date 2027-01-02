test("Ноль", lambda: assert_equal(ways(0), 1))
test("Одна клетка", lambda: assert_equal(ways(1), 1))
test("Три и четыре", lambda: assert_equal((ways(3), ways(4)), (2, 4)))
test("Десять", lambda: assert_equal(ways(10), 64))
def big():
    a = [1]
    for i in range(1, 201):
        a.append(sum(a[i - j] for j in (1, 3, 4) if i >= j))
    assert_equal(ways(200), a[200])
test("Двести клеток", big)
