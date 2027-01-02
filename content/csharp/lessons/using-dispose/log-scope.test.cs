await Check.Test("один раздел", () =>
{
    var log = new Log();
    log.Write("старт");
    using (log.Section("загрузка"))
    {
        log.Write("файл 1");
    }
    log.Write("конец");
    Check.Equal("старт|загрузка|  файл 1|конец", string.Join("|", log.Lines));
});
await Check.Test("вложенные", () =>
{
    var log = new Log();
    using (log.Section("а"))
    using (log.Section("б"))
    {
        log.Write("в");
    }
    log.Write("г");
    Check.Equal("а|  б|    в|г", string.Join("|", log.Lines));
});
await Check.Test("после ошибки", () =>
{
    var log = new Log();
    try
    {
        using (log.Section("а"))
        {
            throw new InvalidOperationException();
        }
    }
    catch (InvalidOperationException)
    {
        log.Write("б");
    }
    Check.Equal("а|б", string.Join("|", log.Lines));
});
