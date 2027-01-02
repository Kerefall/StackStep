public class Context
{
    public string Path { get; set; } = "/";
    public int Status { get; set; } = 200;
    public List<string> Log { get; } = [];
}

public class App
{
    private readonly List<Func<Context, Func<Context, Task>, Task>> parts = [];

    public App Use(Func<Context, Func<Context, Task>, Task> middleware)
    {
        parts.Add(middleware);
        return this;
    }

    public Func<Context, Task> Build()
    {
        Func<Context, Task> handler = context =>
        {
            context.Status = 404;
            return Task.CompletedTask;
        };
        for (int i = parts.Count - 1; i >= 0; i--)
        {
            var part = parts[i];
            var next = handler;
            handler = context => part(context, next);
        }
        return handler;
    }
}
