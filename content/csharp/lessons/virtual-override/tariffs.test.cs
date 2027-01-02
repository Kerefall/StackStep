await Check.Test("обычная", () => Check.Equal(300, new Ride().Cost(10)));
await Check.Test("ночная", () => Check.Equal(450, new NightRide().Cost(10)));
await Check.Test("фиксированная", () => Check.Equal(700, new FixedRide(700).Cost(55)));
await Check.Test("через базовый тип", () =>
{
    List<Ride> rides = [new Ride(), new NightRide(), new FixedRide(50)];
    int total = 0;
    foreach (Ride r in rides)
    {
        total += r.Cost(0);
    }
    Check.Equal(300, total);
});
