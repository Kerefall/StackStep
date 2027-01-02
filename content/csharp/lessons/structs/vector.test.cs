var start = new Position(1, 1);
await Check.Test("движение", () => Check.Equal(new Position(3, 0), start.Move(2, -1)));
await Check.Test("старт на месте", () =>
{
    start.Move(5, 5);
    Check.Equal(1, start.X);
});
await Check.Test("расстояние", () => Check.Equal(5, start.StepsTo(new Position(4, -1))));
await Check.Test("до себя", () => Check.Equal(0, start.StepsTo(start)));
