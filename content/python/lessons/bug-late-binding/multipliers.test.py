def t0():
    assert_equal([f(10) for f in make_multipliers([2, 3, 5])], [20, 30, 50])


test("каждая со своим множителем", t0)

def t1():
    assert_equal(make_multipliers([]), [])


test("пустой список", t1)
