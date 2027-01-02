def t0():
    calls = []

    def load():
        calls.append(1)
        return "данные"

    f = once(load)
    assert_equal([f(), f()], ["данные", "данные"])
    assert_equal(len(calls), 1)


test("функция вызвана один раз", t0)

def t1():
    a = once(lambda: 1)
    b = once(lambda: 2)
    assert_equal([a(), b()], [1, 2])


test("у каждой обёртки свой результат", t1)
