using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Versioning;
using StackStep;

[assembly: SupportedOSPlatform("browser")]

// Точки входа для csharp.worker.ts.
// Task.Run обязателен: только внутри пула потоков Task.Run(...).Result выполняет задачу сразу на месте,
// а не пытается ждать, что в одном потоке невозможно. На это опирается Roslyn, и так же ведёт себя валидатор.
public static partial class Host
{
    static CompileResult? program;

    public static void Main() { }

    /// <summary>Возвращает текст ошибок, пустой при успехе.</summary>
    [JSExport]
    public static async Task<string> Compile(string source, string? harness)
    {
        program = await Task.Run(() => Compiler.Compile(source, harness));
        return program.Errors;
    }

    [JSExport]
    public static async Task<int> Run(string stdin, [JSMarshalAs<JSType.Function<JSType.Number, JSType.String>>] Action<int, string> output) =>
        await Task.Run(() => Executor.Run(program!.Assembly!, program.Symbols!, stdin, output));
}
