public class Log
{
    private int indent;
    public List<string> Lines { get; } = [];

    public void Write(string text) => Lines.Add(new string(' ', indent) + text);

    public IDisposable Section(string title)
    {
        Write(title);
        return new Scope(this);
    }

    private class Scope(Log log) : IDisposable
    {
        public void Dispose()
        {
            log.Write("закрыли");
        }
    }
}
