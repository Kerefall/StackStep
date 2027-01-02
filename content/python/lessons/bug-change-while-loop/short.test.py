def t0():
    assert_equal(remove_short(["я", "и", "кот", "на", "дом"]), ["кот", "дом"])


test("два коротких подряд", t0)

def t1():
    assert_equal(remove_short(["а", "у", "о"]), [])


test("все короткие", t1)

def t2():
    w = ["он", "лес"]
    remove_short(w)
    assert_equal(w, ["лес"])


test("тот же список", t2)
