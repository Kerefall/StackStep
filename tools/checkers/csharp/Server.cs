// Читает задания из stdin (JSON в строке), отвечает строками JSON. Одна программа за раз.
using System.Text;
using System.Text.Json.Nodes;
using StackStep;

// Один рабочий поток, как в браузере: ожидание через .Result и Wait зависает и здесь.
if (!ThreadPool.SetMinThreads(1, 1) || !ThreadPool.SetMaxThreads(1, 1)) throw new InvalidOperationException("нужен DOTNET_PROCESSOR_COUNT=1");

using var input = new StreamReader(Console.OpenStandardInput(), Encoding.UTF8);
using var output = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true };
void Reply(JsonObject o) { lock (output) output.WriteLine(o.ToJsonString()); }

Reply(new() { ["type"] = "ready" });
CompileResult? program = null;
while (input.ReadLine() is { } line)
{
    var job = JsonNode.Parse(line)!;
    if (job["source"] is { } source)
    {
        program = Compiler.Compile((string)source!, (string?)job["harness"]);
        Reply(new() { ["type"] = "compiled", ["ok"] = program.Ok, ["errors"] = program.Errors });
        continue;
    }
    var stdin = (string)job["stdin"]!;
    var code = Task.Run(() => Executor.Run(program!.Assembly!, program.Symbols!, stdin,
        (fd, text) => Reply(new() { ["type"] = "out", ["fd"] = fd, ["text"] = text }))).GetAwaiter().GetResult();
    Reply(new() { ["type"] = "done", ["code"] = code });
}
