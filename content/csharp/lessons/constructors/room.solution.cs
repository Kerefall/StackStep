public class Room
{
    private int width;
    private int length;

    public Room(int width, int length)
    {
        this.width = width;
        this.length = length;
    }

    public int Area() => width * length;

    public bool FitsIn(Room other) => Area() <= other.Area();
}
