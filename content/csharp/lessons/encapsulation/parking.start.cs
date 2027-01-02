public class Parking(int capacity)
{
    public int Free => capacity;

    public bool Enter(string plate) => true;

    public bool Leave(string plate) => true;
}
