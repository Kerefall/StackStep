public static class Grades
{
    public static double? Average(int?[] marks)
    {
        int sum = 0;
        int count = 0;
        foreach (int? mark in marks)
        {
            if (mark is int value)
            {
                sum += value;
                count++;
            }
        }
        if (count == 0)
        {
            return null;
        }
        return (double)sum / count;
    }
}
