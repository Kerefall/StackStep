def caught(broken):
    try:
        check(broken)
    except AssertionError:
        return
    raise Exception("сломанная функция прошла ваши проверки")
test("Верная функция", lambda: check(lambda t, m: 0 if t >= 3000 or m else 300))
test("Граница", lambda: caught(lambda t, m: 0 if t > 3000 or m else 300))
test("and вместо or", lambda: caught(lambda t, m: 0 if t >= 3000 and m else 300))
test("Участник не учтён", lambda: caught(lambda t, m: 0 if t >= 3000 else 300))
test("Всегда бесплатно", lambda: caught(lambda t, m: 0))
test("Граница ниже", lambda: caught(lambda t, m: 0 if t >= 2999 or m else 300))
