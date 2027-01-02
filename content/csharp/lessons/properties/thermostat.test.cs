await Check.Test("начальное значение", () => Check.Equal(20, new Thermostat().Target));
await Check.Test("обычное значение", () => Check.Equal(18, new Thermostat { Target = 18 }.Target));
await Check.Test("сверху", () => Check.Equal(30, new Thermostat { Target = 50 }.Target));
await Check.Test("снизу", () => Check.Equal(5, new Thermostat { Target = -3 }.Target));
await Check.Test("тепло", () =>
{
    var t = new Thermostat();
    Check.True(!t.IsWarm, "20 градусов — не тепло");
    t.Target = 23;
    Check.True(t.IsWarm, "23 градуса — тепло");
});
