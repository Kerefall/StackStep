def run_cases(fn, cases):
    problems = []
    for argument, expected in cases:
        actual = fn(argument)
        if actual != expected:
            problems.append(
                f"{fn.__name__}({argument!r}) = {actual!r}, ожидалось {expected!r}"
            )
    return problems
