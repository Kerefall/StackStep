var deps = new Dictionary<string, string[]>
{
    ["restore"] = [],
    ["compile"] = ["restore"],
    ["test"] = ["compile"],
    ["docs"] = [],
    ["publish"] = ["compile", "test"],
};
await Check.Test("цепочка", () => Check.Equal("restore,compile,test", string.Join(",", Build.Plan(deps, "test"))));
await Check.Test("общая зависимость один раз", () => Check.Equal("restore,compile,test,publish", string.Join(",", Build.Plan(deps, "publish"))));
await Check.Test("без зависимостей", () => Check.Equal("docs", string.Join(",", Build.Plan(deps, "docs"))));
