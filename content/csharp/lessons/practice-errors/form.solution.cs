public record Guest(string Name, int Age, string? City);

public static class Form
{
    public static Guest Parse(string line)
    {
        string[] parts = line.Split(';');
        if (parts.Length != 3)
        {
            throw new FormatException("Нужно три поля");
        }

        string name = parts[0].Trim();
        if (name == "")
        {
            throw new FormatException("Нет имени");
        }

        if (!int.TryParse(parts[1], out int age) || age < 0 || age > 150)
        {
            throw new FormatException("Неверный возраст");
        }

        string city = parts[2].Trim();
        return new Guest(name, age, city == "" ? null : city);
    }
}
