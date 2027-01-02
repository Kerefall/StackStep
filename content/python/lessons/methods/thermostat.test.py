def up():
    t = Thermostat(20)
    t.warmer()
    assert_equal(t.temperature, 21)
test("Теплее", up)
def limit():
    t = Thermostat(29)
    t.warmer()
    t.warmer()
    assert_equal(t.temperature, 30)
    assert_equal(t.is_max(), True)
test("Верхний предел", limit)
def low():
    t = Thermostat(11)
    t.colder()
    t.colder()
    assert_equal(t.temperature, 10)
    assert_equal(t.is_max(), False)
test("Нижний предел", low)
