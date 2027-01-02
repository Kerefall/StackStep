public class SearchTree
{
    private class Node(int value)
    {
        public int Value { get; } = value;
        public Node? Left { get; set; }
        public Node? Right { get; set; }
    }

    private Node? root;

    public bool Add(int value)
    {
        root = new Node(value);
        return true;
    }

    public IEnumerable<int> InOrder() => Walk(root);

    private static IEnumerable<int> Walk(Node? node)
    {
        if (node == null)
        {
            yield break;
        }
        yield return node.Value;
    }
}
