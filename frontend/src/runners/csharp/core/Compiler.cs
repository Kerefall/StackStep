using System.Globalization;
using System.Text;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Emit;
using Microsoft.CodeAnalysis.Text;

namespace StackStep;

public sealed record CompileResult(byte[]? Assembly, byte[]? Symbols, string Errors)
{
    public bool Ok => Assembly is not null;
}

/// <summary>Компилирует код ученика в памяти. Одинаков в браузере и в валидаторе.</summary>
public static class Compiler
{
    public const string MainFile = "Program.cs", CheckFile = "Tests.cs";

    // Как ImplicitUsings в обычном проекте, но без System.Net.Http: сети нет.
    const string Usings = """
        global using System;
        global using System.Collections.Generic;
        global using System.IO;
        global using System.Linq;
        global using System.Threading;
        global using System.Threading.Tasks;
        """;

    static readonly CSharpParseOptions Parse = new(LanguageVersion.Latest, DocumentationMode.None);
    static readonly CultureInfo Russian = new("ru");
    static readonly MetadataReference[] References = [.. Resources("ref/").Select(name => MetadataReference.CreateFromImage(Read(name)))];
    static readonly SyntaxTree UsingsTree = Tree(Usings, "GlobalUsings.cs"), HelpersTree = Tree(Encoding.UTF8.GetString(Read("Check.cs")), "Check.cs");
    static int counter;

    public static CompileResult Compile(string source, string? harness)
    {
        var main = Tree(source, MainFile);
        List<SyntaxTree> own = [main], all = [UsingsTree, main];
        if (harness is not null)
        {
            var tests = Tree(harness, CheckFile);
            own.Add(tests);
            all.AddRange([HelpersTree, tests]);
        }
        var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, optimizationLevel: OptimizationLevel.Debug,
            nullableContextOptions: NullableContextOptions.Enable, concurrentBuild: false);
        // Имя уникально: сборки прошлых запусков остаются загруженными.
        var compilation = CSharpCompilation.Create($"Program{++counter}", all, References, options);

        using MemoryStream dll = new(), pdb = new();
        var result = compilation.Emit(dll, pdb, options: new EmitOptions(debugInformationFormat: DebugInformationFormat.PortablePdb));
        var errors = result.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error)
            .OrderBy(d => d.Location.SourceTree?.FilePath != MainFile).ThenBy(d => d.Location.SourceSpan.Start)
            .Select(Format).Distinct().Take(20).ToList();
        if (errors.Count == 0) errors = [.. own.SelectMany(t => Unsupported.Find(compilation, t)).Distinct().Take(20)];
        return errors.Count > 0 || !result.Success
            ? new(null, null, string.Join("\n", errors) + "\n")
            : new(dll.ToArray(), pdb.ToArray(), "");
    }

    static string Format(Diagnostic d) => At(d.Location) + $"error {d.Id}: {d.GetMessage(Russian)}";

    internal static string At(Location location)
    {
        if (!location.IsInSource) return "";
        var p = location.GetLineSpan();
        return $"{p.Path}({p.StartLinePosition.Line + 1},{p.StartLinePosition.Character + 1}): ";
    }

    static SyntaxTree Tree(string text, string path) =>
        CSharpSyntaxTree.ParseText(SourceText.From(text, Encoding.UTF8), Parse, path);

    static IEnumerable<string> Resources(string prefix) =>
        typeof(Compiler).Assembly.GetManifestResourceNames().Where(n => n.StartsWith(prefix, StringComparison.Ordinal));

    static byte[] Read(string name)
    {
        using var stream = typeof(Compiler).Assembly.GetManifestResourceStream(name) ?? throw new InvalidOperationException($"нет ресурса {name}");
        var bytes = new byte[stream.Length];
        stream.ReadExactly(bytes);
        return bytes;
    }
}

/// <summary>Находит обращения к API, которые компилируются, но в браузере не работают.</summary>
static class Unsupported
{
    // Помечены как неподдерживаемые в браузере, но работают: ввод подменён.
    static readonly HashSet<string> Allowed = ["System.Console.ReadLine", "System.Console.Read", "System.Console.In", "System.Console.SetIn"];

    static readonly Dictionary<string, string> Banned = new()
    {
        ["System.IO.File"] = "файлов в браузере нет", ["System.IO.FileInfo"] = "файлов в браузере нет",
        ["System.IO.FileStream"] = "файлов в браузере нет", ["System.IO.Directory"] = "файлов в браузере нет",
        ["System.IO.DirectoryInfo"] = "файлов в браузере нет", ["System.IO.DriveInfo"] = "файлов в браузере нет",
        ["System.Environment.Exit"] = "завершите программу через return", ["System.Environment.FailFast"] = "завершите программу через return",
        ["System.Console.OpenStandardInput"] = "используйте Console.ReadLine", ["System.Console.OpenStandardOutput"] = "используйте Console.Write",
        ["System.Console.OpenStandardError"] = "используйте Console.Error",
        ["System.Threading.Tasks.Task.Wait"] = "ожидание блокирует единственный поток, используйте await",
        ["System.Threading.Tasks.Task.WaitAll"] = "ожидание блокирует единственный поток, используйте await Task.WhenAll",
        ["System.Threading.Tasks.Task.WaitAny"] = "ожидание блокирует единственный поток, используйте await Task.WhenAny",
        ["System.Threading.Thread.Start"] = "потоков в браузере нет, используйте Task и await",
        ["System.Threading.Thread.Join"] = "потоков в браузере нет, используйте Task и await",
    };

    public static IEnumerable<string> Find(CSharpCompilation compilation, SyntaxTree tree)
    {
        var model = compilation.GetSemanticModel(tree);
        var lines = new HashSet<int>();
        foreach (var node in tree.GetRoot().DescendantNodes())
        {
            if (node is not (SimpleNameSyntax or BaseObjectCreationExpressionSyntax)) continue;
            if (model.GetSymbolInfo(node).Symbol is not { } symbol || symbol.Locations.Any(l => l.IsInSource)) continue;
            if (Reason(symbol) is { } reason && lines.Add(node.GetLocation().GetLineSpan().StartLinePosition.Line))
                yield return Compiler.At(node.GetLocation()) + $"error SS0001: {Name(symbol)} здесь недоступно: {reason}";
        }
    }

    static string Name(ISymbol s) => s is IMethodSymbol { MethodKind: MethodKind.Constructor } or INamedTypeSymbol
        ? (s as INamedTypeSymbol ?? s.ContainingType).Name : $"{s.ContainingType?.Name}.{s.Name}";

    static string FullName(ISymbol s) => s is INamedTypeSymbol t
        ? $"{t.ContainingNamespace.ToDisplayString()}.{t.Name}" : $"{(s.ContainingType is { } c ? FullName(c) + "." : "")}{s.Name}";

    static string? Reason(ISymbol symbol)
    {
        if (symbol is not (IMethodSymbol or IPropertySymbol or IEventSymbol or IFieldSymbol or INamedTypeSymbol)) return null;
        for (ISymbol? s = symbol.OriginalDefinition; s is not null; s = s.ContainingType)
        {
            var name = FullName(s);
            if (Allowed.Contains(name)) return null;
            if (Banned.TryGetValue(name, out var reason)) return reason;
            if (s.GetAttributes().Any(a => a.AttributeClass?.Name == "UnsupportedOSPlatformAttribute"
                && a.ConstructorArguments is [{ Value: string os }, ..] && os == "browser")) return "не поддерживается в браузере";
        }
        return null;
    }
}
