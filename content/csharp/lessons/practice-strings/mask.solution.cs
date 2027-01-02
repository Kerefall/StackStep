public static class Receipt
{
    public static string Mask(string card)
    {
        string digits = card.Replace(" ", "");
        if (digits.Length <= 4)
        {
            return digits;
        }
        return new string('*', digits.Length - 4) + digits[^4..];
    }
}
