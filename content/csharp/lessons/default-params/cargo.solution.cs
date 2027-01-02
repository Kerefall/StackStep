public static class Cargo
{
    public static int Cost(int kg, int perKg = 20, bool fragile = false)
    {
        int cost = kg * perKg;
        if (fragile)
        {
            cost += 500;
        }
        return cost;
    }
}
