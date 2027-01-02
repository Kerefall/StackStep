public static class Index
{
    public static Dictionary<char, List<string>> Build(string[] words)
    {
        Dictionary<char, List<string>> index = new();
        foreach (string word in words)
        {
            char letter = word[0];
            if (!index.ContainsKey(letter))
            {
                index[letter] = [];
            }
            index[letter].Add(word);
        }
        return index;
    }
}
