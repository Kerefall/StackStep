public static class Money
{
    public static (int Rubles, int Kopecks) Split(int kopecks)
    {
        return (kopecks / 100, kopecks % 100);
    }
}
