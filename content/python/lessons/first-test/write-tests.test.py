def _good(items):
    s = sorted(items)
    m = len(s) // 2
    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2
def _unsorted(items):
    m = len(items) // 2
    return items[m] if len(items) % 2 else (items[m - 1] + items[m]) / 2
def _odd_only(items):
    return sorted(items)[len(items) // 2]
def caught(broken):
    try:
        check(broken)
    except AssertionError:
        return
    raise Exception("сломанная функция прошла ваши проверки")
test("Верная функция проходит", lambda: check(_good))
test("Забыта сортировка", lambda: caught(_unsorted))
test("Забыта чётная длина", lambda: caught(_odd_only))
