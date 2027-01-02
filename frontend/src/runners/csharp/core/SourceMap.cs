using System.Diagnostics;
using System.Reflection;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;

namespace StackStep;

/// <summary>Номера строк для стека. Среда выполнения в браузере сама символы не читает.</summary>
sealed class SourceMap(Assembly program, byte[] symbols)
{
    readonly MetadataReader reader = MetadataReaderProvider.FromPortablePdbStream(new MemoryStream(symbols)).GetMetadataReader();

    public (string File, int Line)? Find(StackFrame frame)
    {
        if (frame.GetMethod() is not { } method || method.Module.Assembly != program) return null;
        var row = method.MetadataToken & 0xFFFFFF;
        if (row == 0 || row > reader.GetTableRowCount(TableIndex.MethodDebugInformation)) return null;
        var info = reader.GetMethodDebugInformation(MetadataTokens.MethodDebugInformationHandle(row));
        if (info.SequencePointsBlob.IsNil) return null;
        var offset = frame.GetILOffset();
        SequencePoint? best = null;
        foreach (var point in info.GetSequencePoints())
            if (!point.IsHidden && (best is null || point.Offset <= offset)) best = point;
        return best is { } p ? (reader.GetString(reader.GetDocument(p.Document).Name), p.StartLine) : null;
    }
}
