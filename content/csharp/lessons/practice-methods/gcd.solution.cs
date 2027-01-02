public static class Floor
{
    public static int TileSide(int a, int b)
    {
        return b == 0 ? a : TileSide(b, a % b);
    }

    public static int TileCount(int a, int b)
    {
        int side = TileSide(a, b);
        return (a / side) * (b / side);
    }
}
