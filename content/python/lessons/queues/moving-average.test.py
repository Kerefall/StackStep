def two():
    m = MovingAverage(2)
    assert_equal([m.add(10), m.add(20), m.add(40)], [10.0, 15.0, 30.0])
test("Окно 2", two)
def one():
    m = MovingAverage(1)
    m.add(5)
    assert_equal(m.add(7), 7.0)
test("Окно 1", one)
