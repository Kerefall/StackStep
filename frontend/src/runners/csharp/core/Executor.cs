using System.Diagnostics;
using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;

namespace StackStep;

/// <summary>Запускает скомпилированную программу и возвращает код завершения.</summary>
public static class Executor
{
    static SourceMap? map;

    public static async Task<int> Run(byte[] assembly, byte[] symbols, string stdin, Action<int, string> output)
    {
        var active = true;
        // Задачи, пережившие прошлый запуск, не должны писать в вывод следующего.
        void Send(int fd, string text) { if (active) output(fd, text); }
        var stdout = new Writer(1, Send);
        var stderr = new Writer(2, Send);
        CultureInfo.CurrentCulture = CultureInfo.CurrentUICulture = CultureInfo.InvariantCulture;
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.DefaultThreadCurrentUICulture = null;
        Console.SetIn(new StringReader(stdin));
        Console.SetOut(stdout);
        Console.SetError(stderr);
        Environment.ExitCode = 0;
        AppContext.SetData("stackstep.report", (string name, Exception? error) =>
            stdout.Line(error is null ? $"##PASS {OneLine(name)}" : $"##FAIL {OneLine(name)}: {Explain(error)}"));
        try
        {
            var program = Assembly.Load(assembly);
            map = new SourceMap(program, symbols);
            return await Invoke(program);
        }
        catch (Exception e)
        {
            stderr.Write(Describe(e));
            return 1;
        }
        finally { active = false; }
    }

    static async Task<int> Invoke(Assembly program)
    {
        var entry = program.EntryPoint!;
        // Для async Main компилятор создаёт обёртку, которая ждёт блокируя поток. В браузере так нельзя.
        if (entry.Name == "<Main>")
            entry = entry.DeclaringType!.GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
                .Single(m => m.Name is "Main" or "<Main>$" && typeof(Task).IsAssignableFrom(m.ReturnType));
        object?[] args = entry.GetParameters().Length == 0 ? [] : [Array.Empty<string>()];
        var result = entry.Invoke(null, BindingFlags.DoNotWrapExceptions, null, args, null);
        return result switch
        {
            Task<int> t => await t,
            Task t => await Done(t),
            int code => code,
            _ => Environment.ExitCode,
        };
    }

    static async Task<int> Done(Task t) { await t; return Environment.ExitCode; }

    static string OneLine(string s) => string.Join(' ', s.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));

    static string Explain(Exception e)
    {
        var text = e.GetType().Name == "CheckFailedException" ? e.Message : $"{e.GetType().Name}: {e.Message}";
        var line = Frames(e).FirstOrDefault(f => f.File == Compiler.MainFile).Line;
        return OneLine(text) + (line > 0 ? $" ({Compiler.MainFile}, строка {line})" : "");
    }

    static string Describe(Exception e)
    {
        var text = new StringBuilder("Unhandled exception. ");
        for (Exception? x = e; x is not null; x = x.InnerException)
        {
            if (x != e) text.Append(" ---> ");
            text.Append(x.GetType()).Append(": ").Append(x.Message).Append('\n');
            foreach (var (method, file, line) in Frames(x).Take(20)) text.Append($"   at {method} in {file}:line {line}\n");
        }
        return text.ToString();
    }

    static IEnumerable<(string Method, string File, int Line)> Frames(Exception e) =>
        from f in new StackTrace(e).GetFrames()
        let at = map?.Find(f)
        where at?.File is Compiler.MainFile or Compiler.CheckFile
        select (MethodName(f.GetMethod()), at.Value.File, at.Value.Line);

    /// <summary>Возвращает имя из исходника вместо имени, созданного компилятором.</summary>
    static string MethodName(MethodBase? m)
    {
        if (m is null) return "?";
        var type = m.DeclaringType;
        var raw = m.Name == "MoveNext" && type is not null ? type.Name : m.Name;
        while (type is { DeclaringType: not null } && type.Name.StartsWith('<')) type = type.DeclaringType;
        var local = Regex.Match(raw, @"g__(\w+)\|");
        var name = local.Success ? local.Groups[1].Value : raw.Contains('<') ? Regex.Match(raw, @"<(\w+)>").Groups[1].Value : raw;
        return type is null ? name : $"{type.Name}.{name}";
    }

    sealed class Writer(int fd, Action<int, string> send) : TextWriter(CultureInfo.InvariantCulture)
    {
        bool lineOpen;

        public override Encoding Encoding => Encoding.UTF8;
        [AllowNull] public override string NewLine { get => "\n"; set { } }
        public override void Write(char value) => Write(value.ToString());
        public override void Write(char[] buffer, int index, int count) => Write(new string(buffer, index, count));
        public override void Write(ReadOnlySpan<char> buffer) => Write(buffer.ToString());
        public override void WriteLine() => Write("\n");
        public override void WriteLine(string? value) => Write(value + "\n");

        public override void Write(string? value)
        {
            if (string.IsNullOrEmpty(value)) return;
            lineOpen = value[^1] != '\n';
            send(fd, value);
        }

        public void Line(string text) => Write((lineOpen ? "\n" : "") + text + "\n");
    }
}
