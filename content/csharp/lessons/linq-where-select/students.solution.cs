public record Student(string Name, int Grade, double Average);

public static class School
{
    public static List<string> Best(List<Student> all)
    {
        return all
            .Where(s => s.Average >= 4.5)
            .Select(s => $"{s.Name} ({s.Grade})")
            .ToList();
    }
}
