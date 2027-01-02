// Помощники проверки. Компилируются вместе с кодом ученика и файлом проверки.
#nullable enable
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;

public sealed class CheckFailedException(string message) : Exception(message);

public static class Check
{
    public static Task Test(string name, Action body) => Test(name, () => { body(); return Task.CompletedTask; });

    public static async Task Test(string name, Func<Task> body)
    {
        var emit = (Action<string, Exception?>)AppContext.GetData("stackstep.report")!;
        Exception? error = null;
        var savedOut = Console.Out;
        try { await body(); }
        catch (Exception e) { error = e; }
        Console.SetOut(savedOut);
        emit(name, error);
    }

    public static void Equal<T>(T expected, T actual, string message = "")
    {
        if (!Same(expected, actual)) Fail(expected, actual, message);
    }

    public static void Equal<T>(IEnumerable<T>? expected, IEnumerable<T>? actual, string message = "")
    {
        if (!Same(expected, actual)) Fail(expected, actual, message);
    }

    public static void Equal(double expected, double actual, double tolerance)
    {
        if (!(Math.Abs(expected - actual) <= tolerance)) Fail(expected, actual, "");
    }

    public static void NotEqual<T>(T expected, T actual, string message = "")
    {
        if (Same(expected, actual)) throw new CheckFailedException(Prefix(message) + "значения не должны совпадать: " + Show(actual));
    }

    public static void True(bool condition, string message = "условие не выполнено")
    {
        if (!condition) throw new CheckFailedException(message);
    }

    public static void False(bool condition, string message = "условие не должно выполняться") => True(!condition, message);

    public static T Throws<T>(Action body) where T : Exception
    {
        try { body(); }
        catch (T e) { return e; }
        catch (Exception e) { throw Unexpected<T>(e); }
        throw Unexpected<T>(null);
    }

    public static async Task<T> Throws<T>(Func<Task> body) where T : Exception
    {
        try { await body(); }
        catch (T e) { return e; }
        catch (Exception e) { throw Unexpected<T>(e); }
        throw Unexpected<T>(null);
    }

    static CheckFailedException Unexpected<T>(Exception? e) =>
        new($"ожидалось исключение {typeof(T).Name}, " + (e is null ? "но его не было" : $"получено {e.GetType().Name}: {e.Message}"));

    static string Prefix(string message) => message == "" ? "" : message + ": ";

    static void Fail(object? expected, object? actual, string message) =>
        throw new CheckFailedException($"{Prefix(message)}получено {Show(actual)}, ожидалось {Show(expected)}");

    static bool Same(object? a, object? b)
    {
        if (a is null || b is null) return a is null && b is null;
        if (a is string || b is string) return a.Equals(b);
        if (a is IDictionary x && b is IDictionary y)
        {
            if (x.Count != y.Count) return false;
            foreach (var key in x.Keys) if (!y.Contains(key) || !Same(x[key], y[key])) return false;
            return true;
        }
        if (a is IEnumerable p && b is IEnumerable q)
        {
            var left = p.Cast<object?>().ToList();
            var right = q.Cast<object?>().ToList();
            if (left.Count != right.Count) return false;
            if (IsSet(a) && IsSet(b)) return left.All(l => right.Any(r => Same(l, r)));
            return left.Zip(right).All(z => Same(z.First, z.Second));
        }
        return a.Equals(b);
    }

    static bool IsSet(object o) => o.GetType().GetInterfaces().Any(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IReadOnlySet<>));

    static string Show(object? v) => v switch
    {
        null => "null",
        string s => "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n").Replace("\r", "\\r") + "\"",
        char c => $"'{c}'",
        bool b => b ? "true" : "false",
        IDictionary d => "{" + string.Join(", ", d.Keys.Cast<object>().Take(50).Select(k => Show(k) + ": " + Show(d[k]))) + "}",
        IEnumerable e => "[" + string.Join(", ", e.Cast<object?>().Take(50).Select(Show)) + "]",
        IFormattable f => f.ToString(null, CultureInfo.InvariantCulture),
        _ => v.ToString() ?? "null",
    };
}
