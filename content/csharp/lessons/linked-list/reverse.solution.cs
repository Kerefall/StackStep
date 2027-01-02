public class Node(int value, Node? next = null)
{
    public int Value { get; } = value;
    public Node? Next { get; set; } = next;
}

public static class Train
{
    public static int Length(Node? head)
    {
        int count = 0;
        for (Node? n = head; n != null; n = n.Next)
        {
            count++;
        }
        return count;
    }

    public static Node? Reverse(Node? head)
    {
        Node? previous = null;
        Node? current = head;
        while (current != null)
        {
            Node? next = current.Next;
            current.Next = previous;
            previous = current;
            current = next;
        }
        return previous;
    }
}
