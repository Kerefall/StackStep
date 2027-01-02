public class Player
{
    private readonly List<string> tracks = [];
    private int position;

    public int Count => tracks.Count;

    public string Current => Count == 0 ? "тишина" : tracks[position];

    public void Add(string track)
    {
        tracks.Add(track);
    }

    public void Next()
    {
        Move(1);
    }

    public void Previous()
    {
        Move(-1);
    }

    private void Move(int step)
    {
        if (Count > 0)
        {
            position = (position + step + Count) % Count;
        }
    }
}
