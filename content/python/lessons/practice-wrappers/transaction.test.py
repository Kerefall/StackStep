def success():
    d = {"a": 1}
    with transaction(d):
        d["a"] = 2
    assert_equal(d, {"a": 2})
test("Успех", success)
def rollback():
    d = {"a": 1, "b": 5}
    try:
        with transaction(d):
            d["a"] = 100
            del d["b"]
            d["c"] = 7
            raise RuntimeError("сбой")
    except RuntimeError:
        assert_equal(d, {"a": 1, "b": 5})
        return
    raise AssertionError("исключение должно пройти наружу")
test("Откат", rollback)
