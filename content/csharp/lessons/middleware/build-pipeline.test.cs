Func<Context, Func<Context, Task>, Task> Trace(string name) => async (c, next) =>
{
    c.Log.Add($"{name}>");
    await next(c);
    c.Log.Add($"<{name}");
};
await Check.Test("порядок туда и обратно", async () =>
{
    var c = new Context();
    await new App().Use(Trace("а")).Use(Trace("б")).Build()(c);
    Check.Equal("а> б> <б <а", string.Join(" ", c.Log));
});
await Check.Test("конец цепочки", async () =>
{
    var c = new Context();
    await new App().Build()(c);
    Check.Equal(404, c.Status);
});
await Check.Test("короткое замыкание", async () =>
{
    var c = new Context();
    var app = new App().Use((ctx, next) => { ctx.Status = 403; return Task.CompletedTask; }).Use(Trace("б"));
    await app.Build()(c);
    Check.Equal(403, c.Status);
    Check.Equal(0, c.Log.Count);
});
await Check.Test("повторный запуск", async () =>
{
    var run = new App().Use(Trace("а")).Build();
    await run(new Context());
    var second = new Context();
    await run(second);
    Check.Equal("а> <а", string.Join(" ", second.Log));
});
