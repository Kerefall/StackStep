bool Valid(Dictionary<string, string[]> refs)
{
    var order = Cleaner.Order(refs);
    return order.Count == refs.Count && order.Distinct().Count() == refs.Count
        && refs.All(p => p.Value.All(parent => order.IndexOf(p.Key) < order.IndexOf(parent)));
}
await Check.Test("цепочка", () => Check.True(Valid(new() { ["users"] = [], ["orders"] = ["users"], ["items"] = ["orders"] }), "неверный порядок"));
await Check.Test("две ссылки", () => Check.True(Valid(new() { ["books"] = [], ["loans"] = ["books", "readers"], ["readers"] = [], ["fines"] = ["loans", "readers"] }), "неверный порядок"));
