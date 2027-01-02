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
        return context => Task.CompletedTask;
    }
}
