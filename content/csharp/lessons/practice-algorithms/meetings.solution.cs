public static class Clinic
{
    public static int Rooms(List<(int Start, int End)> visits)
    {
        PriorityQueue<int, int> busyUntil = new();
        foreach (var (start, end) in visits.OrderBy(v => v.Start))
        {
            if (busyUntil.Count > 0 && busyUntil.Peek() <= start)
            {
                busyUntil.Dequeue();
            }
            busyUntil.Enqueue(end, end);
        }
        return busyUntil.Count;
    }
}
