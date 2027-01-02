test("Порядок", lambda: assert_equal(common([3, 1, 2], [2, 3]), [3, 2]))
test("Повторы остаются", lambda: assert_equal(common([1, 1], [1]), [1, 1]))
test("Нет общих", lambda: assert_equal(common([1], []), []))
def counted():
    class N:
        checks = 0
        def __init__(self, v):
            self.v = v
        def __hash__(self):
            return hash(self.v)
        def __eq__(self, other):
            N.checks += 1
            return self.v == other.v
    a = [N(i) for i in range(300)]
    b = [N(i) for i in range(300, 600)]
    assert_equal(common(a, b), [])
    assert N.checks < 5000, f"слишком много сравнений: {N.checks}"
test("Мало сравнений", counted)
