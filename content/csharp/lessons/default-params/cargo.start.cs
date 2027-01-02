public static class Cargo
{
    public static int Cost(int kg, int perKg, bool fragile)
    {
        return kg * perKg;
    }
}
