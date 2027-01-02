List<int> pauses = [];
Task Wait(int ms)
{
    pauses.Add(ms);
    return Task.CompletedTask;
}
Func<Task<string>> FailTimes(int times)
{
    int calls = 0;
    return async () =>
    {
        await Task.Yield();
        calls++;
        return calls <= times ? throw new TimeoutException() : $"попытка {calls}";
    };
}
await Check.Test("сразу успех", async () =>
{
    pauses.Clear();
    Check.Equal("попытка 1", await Retry.RunAsync(FailTimes(0), 3, Wait));
    Check.Equal(0, pauses.Count);
});
await Check.Test("успех с четвёртой", async () =>
{
    pauses.Clear();
    Check.Equal("попытка 4", await Retry.RunAsync(FailTimes(3), 5, Wait));
    Check.Equal("100,200,400", string.Join(",", pauses));
});
await Check.Test("попытки кончились", async () =>
{
    pauses.Clear();
    bool thrown = false;
    try
    {
        await Retry.RunAsync(FailTimes(10), 3, Wait);
    }
    catch (TimeoutException)
    {
        thrown = true;
    }
    Check.True(thrown, "ожидалось TimeoutException");
    Check.Equal("100,200", string.Join(",", pauses));
});
await Check.Test("другая ошибка без повторов", async () =>
{
    int calls = 0;
    try
    {
        await Retry.RunAsync<int>(() => { calls++; throw new ArgumentException(); }, 5, Wait);
    }
    catch (ArgumentException)
    {
    }
    Check.Equal(1, calls);
});
