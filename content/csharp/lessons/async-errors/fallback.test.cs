async Task<string> Ok(string s)
{
    await Task.Yield();
    return s;
}
async Task<string> Fail(Exception e)
{
    await Task.Yield();
    throw e;
}
await Check.Test("основной отвечает", async () => Check.Equal("а", await Resilient.GetAsync(() => Ok("а"), () => Ok("б"))));
await Check.Test("время вышло", async () => Check.Equal("б", await Resilient.GetAsync(() => Fail(new TimeoutException()), () => Ok("б"))));
await Check.Test("другая ошибка", async () =>
{
    string caught = "";
    try
    {
        await Resilient.GetAsync(() => Fail(new InvalidOperationException()), () => Ok("б"));
    }
    catch (InvalidOperationException)
    {
        caught = "да";
    }
    Check.Equal("да", caught);
});
