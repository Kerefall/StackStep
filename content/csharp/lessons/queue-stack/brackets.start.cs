public static class Brackets
{
    public static bool IsBalanced(string text)
    {
        Stack<char> open = new();
        foreach (char c in text)
        {
            if (c == '(' || c == '[')
            {
                open.Push(c);
            }
        }
        return open.Count == 0;
    }
}
