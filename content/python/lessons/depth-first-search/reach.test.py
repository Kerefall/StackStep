g = {1: [2], 2: [1, 3], 3: [2], 4: [5], 5: [4], 6: []}
test("Через посредника", lambda: assert_equal(reach(g, 1), [1, 2, 3]))
test("Другая группа", lambda: assert_equal(reach(g, 5), [4, 5]))
test("Один", lambda: assert_equal(reach(g, 6), [6]))
test("Кольцо", lambda: assert_equal(reach({1: [2], 2: [3], 3: [1]}, 2), [1, 2, 3]))
def chain():
    n = 20000
    line = {i: [j for j in (i - 1, i + 1) if 0 <= j < n] for i in range(n)}
    assert_equal(len(reach(line, 0)), n)
test("Цепочка из 20000 вершин", chain)
