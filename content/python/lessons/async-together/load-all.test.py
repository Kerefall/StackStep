async def values():
    async def fetch(name):
        await asyncio.sleep(0.01 if name == "a" else 0)
        return name * 2
    assert_equal(await load_all(["a", "b"], fetch), {"a": "aa", "b": "bb"})
test("Результаты", values)
async def together():
    active = peak = 0
    async def fetch(name):
        nonlocal active, peak
        active += 1
        peak = max(peak, active)
        await asyncio.sleep(0.01)
        active -= 1
    await load_all(["a", "b", "c"], fetch)
    assert_equal(peak, 3, "одновременных загрузок")
test("Загрузки идут одновременно", together)
async def empty():
    async def fetch(name):
        return name
    assert_equal(await load_all([], fetch), {})
test("Пустой список", empty)
