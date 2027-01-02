public readonly record struct Position(int X, int Y)
{
    public Position Move(int dx, int dy) => new Position(X + dx, Y + dy);

    public int StepsTo(Position other) => Math.Abs(X - other.X) + Math.Abs(Y - other.Y);
}
