def check(shipping):
    assert shipping(3000, False) == 0
    assert shipping(2999, False) == 300
    assert shipping(100, True) == 0
