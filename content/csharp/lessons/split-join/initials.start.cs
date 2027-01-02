public static class Names
{
    public static string Short(string fullName)
    {
        string[] parts = fullName.Split(' ');
        return parts[0];
    }
}
