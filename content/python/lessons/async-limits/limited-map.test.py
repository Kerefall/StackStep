async def check(limit, expected_peak):
    active = peak = 0
    async def fn(x):
        nonlocal active, peak
        active += 1
        peak = max(peak, active)
        await asyncio.sleep(0.005)
        active -= 1
        return x * x
    assert_equal(await limited_map(fn, [1, 2, 3, 4, 5], limit), [1, 4, 9, 16, 25])
    assert_equal(peak, expected_peak, "одновременных вызовов")
test("Не больше двух", lambda: check(2, 2))
test("По одному", lambda: check(1, 1))
test("Предел больше числа задач", lambda: check(10, 5))
