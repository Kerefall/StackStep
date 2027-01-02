SearchTree Make(params int[] values)
{
    var t = new SearchTree();
    foreach (int v in values)
    {
        t.Add(v);
    }
    return t;
}
await Check.Test("порядок", () => Check.Equal("1,3,4,6,8", string.Join(",", Make(4, 1, 8, 3, 6).InOrder())));
await Check.Test("повтор", () =>
{
    var t = Make(5, 2);
    Check.True(!t.Add(2), "двойка уже есть");
    Check.True(t.Add(9), "девятки ещё нет");
    Check.Equal("2,5,9", string.Join(",", t.InOrder()));
});
await Check.Test("пустое", () => Check.Equal(0, new SearchTree().InOrder().Count()));
await Check.Test("по возрастанию", () => Check.Equal("1,2,3,4", string.Join(",", Make(1, 2, 3, 4).InOrder())));
