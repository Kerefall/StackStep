def make(value, delay, log):
    async def fetch():
        try:
            await asyncio.sleep(delay)
            return value
        except asyncio.CancelledError:
            log.append(value)
            raise
    return fetch
async def second_wins():
    log = []
    assert_equal(await fastest([make("a", 1, log), make("b", 0.01, log), make("c", 1, log)]), "b")
    assert_equal(sorted(log), ["a", "c"], "отменённые")
test("Побеждает быстрый, остальные отменены", second_wins)
async def single():
    assert_equal(await fastest([make("x", 0, [])]), "x")
test("Один источник", single)
