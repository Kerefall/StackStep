def t0():
    assert_equal([next_number(), next_number(), next_number()], [1, 2, 3])


test("номера по порядку", t0)
