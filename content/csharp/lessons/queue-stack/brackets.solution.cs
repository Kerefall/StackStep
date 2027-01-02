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
            else if (c == ')' || c == ']')
            {
                char expected = c == ')' ? '(' : '[';
                if (open.Count == 0 || open.Pop() != expected)
                {
                    return false;
                }
            }
        }
        return open.Count == 0;
    }
}
