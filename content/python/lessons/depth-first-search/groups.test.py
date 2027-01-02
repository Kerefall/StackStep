test("Три части", lambda: assert_equal(components({6: [], 4: [5], 5: [4], 1: [2], 2: [1, 3], 3: [2]}), [[1, 2, 3], [4, 5], [6]]))
test("Всё связано", lambda: assert_equal(components({2: [1], 1: [2]}), [[1, 2]]))
test("Пустой граф", lambda: assert_equal(components({}), []))
def big():
    graph = {i: [i + 1] if i % 2 == 0 else [i - 1] for i in range(20000)}
    result = components(graph)
    assert_equal((len(result), result[0], result[-1]), (10000, [0, 1], [19998, 19999]))
test("Десять тысяч пар", big)
