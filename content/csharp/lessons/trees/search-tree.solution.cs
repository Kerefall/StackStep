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
        if (root == null)
        {
            root = new Node(value);
            return true;
        }

        Node current = root;
        while (true)
        {
            if (value == current.Value)
            {
                return false;
            }
            if (value < current.Value)
            {
                if (current.Left == null)
                {
                    current.Left = new Node(value);
                    return true;
                }
                current = current.Left;
            }
            else
            {
                if (current.Right == null)
                {
                    current.Right = new Node(value);
                    return true;
                }
                current = current.Right;
            }
        }
    }

    public IEnumerable<int> InOrder() => Walk(root);

    private static IEnumerable<int> Walk(Node? node)
    {
        if (node == null)
        {
            yield break;
        }
        foreach (int v in Walk(node.Left))
        {
            yield return v;
        }
        yield return node.Value;
        foreach (int v in Walk(node.Right))
        {
            yield return v;
        }
    }
}
