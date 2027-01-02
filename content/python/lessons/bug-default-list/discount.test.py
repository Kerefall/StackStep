def t0():
    assert_equal(order_total([100, 200], 10), 270)


test("скидка 10 процентов", t0)

def t1():
    assert_equal(order_total([50], 0), 50)


test("без скидки", t1)

def t2():
    assert_equal(order_total([80, 20], 50), 50)


test("половина", t2)
