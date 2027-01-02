int calls = 0;
async Task<string> Load()
{
    int n = ++calls;
    await Task.Delay(5);
    return $"ответ {n}";
}
await Check.Test("один вызов на троих", async () =>
{
    calls = 0;
    var f = new SingleFlight();
    string[] r = await Task.WhenAll(f.GetAsync("a", Load), f.GetAsync("a", Load), f.GetAsync("a", Load));
    Check.Equal("ответ 1,ответ 1,ответ 1", string.Join(",", r));
    Check.Equal(1, calls);
});
await Check.Test("разные ключи", async () =>
{
    calls = 0;
    var f = new SingleFlight();
    await Task.WhenAll(f.GetAsync("a", Load), f.GetAsync("b", Load));
    Check.Equal(2, calls);
});
await Check.Test("после завершения новая загрузка", async () =>
{
    calls = 0;
    var f = new SingleFlight();
    await f.GetAsync("a", Load);
    Check.Equal("ответ 2", await f.GetAsync("a", Load));
});
await Check.Test("после ошибки можно снова", async () =>
{
    var f = new SingleFlight();
    bool failed = false;
    try { await f.GetAsync("a", async () => { await Task.Yield(); throw new TimeoutException(); }); }
    catch (TimeoutException) { failed = true; }
    Check.True(failed, "ошибка должна дойти до вызывающего");
    Check.Equal("ок", await f.GetAsync("a", () => Task.FromResult("ок")));
});
