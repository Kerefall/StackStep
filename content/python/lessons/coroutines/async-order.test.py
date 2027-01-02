async def one():
    assert_equal(await order("чай", 0), "чай подан")
test("Один заказ", one)
async def both():
    assert_equal(await breakfast(), ["кофе подан", "омлет подан"])
test("Завтрак", both)
async def waits():
    log = []
    async def other():
        log.append("другая задача")
    task = asyncio.create_task(other())
    await order("x", 0.01)
    assert_equal(log, ["другая задача"], "во время ожидания должны работать другие")
    await task
test("Ожидание не блокирует", waits)
