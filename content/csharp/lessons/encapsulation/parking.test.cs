await Check.Test("въезд занимает место", () =>
{
    var p = new Parking(2);
    Check.True(p.Enter("А1"), "место есть");
    Check.Equal(1, p.Free);
});
await Check.Test("мест нет", () =>
{
    var p = new Parking(1);
    p.Enter("А1");
    Check.True(!p.Enter("Б2"), "мест нет");
    Check.Equal(0, p.Free);
});
await Check.Test("уже внутри", () =>
{
    var p = new Parking(5);
    p.Enter("А1");
    Check.True(!p.Enter("А1"), "машина уже внутри");
    Check.Equal(4, p.Free);
});
await Check.Test("выезд", () =>
{
    var p = new Parking(1);
    p.Enter("А1");
    Check.True(p.Leave("А1"), "машина была внутри");
    Check.True(!p.Leave("А1"), "её уже нет");
    Check.Equal(1, p.Free);
});
