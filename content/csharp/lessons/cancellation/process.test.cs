await Check.Test("без отмены", async () => Check.Equal(3, await Worker.RunAsync(["а", "б", "в"], _ => Task.CompletedTask, CancellationToken.None)));
await Check.Test("отмена посередине", async () =>
{
    using var source = new CancellationTokenSource();
    List<string> seen = [];
    int done = await Worker.RunAsync(["а", "б", "в"], s =>
    {
        seen.Add(s);
        if (s == "б")
        {
            source.Cancel();
        }
        return Task.CompletedTask;
    }, source.Token);
    Check.Equal(2, done);
    Check.Equal("а,б", string.Join(",", seen));
});
await Check.Test("отменено заранее", async () => Check.Equal(0, await Worker.RunAsync(["а"], _ => Task.CompletedTask, new CancellationToken(true))));
