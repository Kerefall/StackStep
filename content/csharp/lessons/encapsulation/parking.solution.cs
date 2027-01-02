public class Parking(int capacity)
{
    private readonly HashSet<string> cars = [];

    public int Free => capacity - cars.Count;

    public bool Enter(string plate)
    {
        if (Free == 0)
        {
            return false;
        }
        return cars.Add(plate);
    }

    public bool Leave(string plate) => cars.Remove(plate);
}
