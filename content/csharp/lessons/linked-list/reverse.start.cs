public class Node(int value, Node? next = null)
{
    public int Value { get; } = value;
    public Node? Next { get; set; } = next;
}

public static class Train
{
    public static int Length(Node? head) => 0;

    public static Node? Reverse(Node? head) => head;
}
