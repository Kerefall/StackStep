string Show(Node? n)
{
    List<int> values = [];
    for (; n != null && values.Count < 100; n = n.Next)
    {
        values.Add(n.Value);
    }
    return string.Join(",", values);
}
await Check.Test("длина", () => Check.Equal(3, Train.Length(new Node(1, new Node(2, new Node(3))))));
await Check.Test("длина пустого", () => Check.Equal(0, Train.Length(null)));
await Check.Test("разворот", () => Check.Equal("3,2,1", Show(Train.Reverse(new Node(1, new Node(2, new Node(3)))))));
await Check.Test("один узел", () => Check.Equal("7", Show(Train.Reverse(new Node(7)))));
await Check.Test("пустой", () => Check.True(Train.Reverse(null) == null, "ожидался null"));
await Check.Test("узлы те же", () =>
{
    var last = new Node(2);
    var head = new Node(1, last);
    Check.True(ReferenceEquals(last, Train.Reverse(head)), "нужно вернуть прежний узел");
});
