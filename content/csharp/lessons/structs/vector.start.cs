public readonly record struct Position(int X, int Y)
{
    public Position Move(int dx, int dy) => this;

    public int StepsTo(Position other) => 0;
}
