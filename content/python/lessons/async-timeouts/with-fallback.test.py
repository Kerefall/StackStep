async def ok():
    async def fetch():
        return 5
    assert_equal(await fetch_or(fetch, 1, 0), 5)
test("Успех", ok)
async def late():
    async def fetch():
        await asyncio.sleep(5)
    assert_equal(await fetch_or(fetch, 0.01, "нет"), "нет")
test("Слишком долго", late)
async def broken():
    async def fetch():
        raise ConnectionError("x")
    assert_equal(await fetch_or(fetch, 1, 0), 0)
test("Нет связи", broken)
async def other():
    async def fetch():
        raise ValueError("x")
    try:
        await fetch_or(fetch, 1, 0)
    except ValueError:
        return
    raise AssertionError("ValueError должен пройти наружу")
test("Другая ошибка", other)
