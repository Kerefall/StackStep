public static class Names
{
    public static string Short(string fullName)
    {
        string[] parts = fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return $"{parts[0]} {parts[1][0]}. {parts[2][0]}.";
    }
}
