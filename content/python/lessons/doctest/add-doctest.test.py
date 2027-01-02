def examples():
    import doctest
    found = doctest.DocTestFinder().find(plural, "plural", module=False, globs={"plural": plural})
    lines = [e.source.strip() for t in found for e in t.examples]
    assert "plural(1)" in lines and "plural(5)" in lines, "нужны примеры plural(1) и plural(5)"
    runner = doctest.DocTestRunner(verbose=False)
    out = []
    for t in found:
        runner.run(t, out=out.append)
    assert runner.failures == 0, "пример не совпал с результатом: " + "".join(out)
test("Примеры есть и проходят", examples)
