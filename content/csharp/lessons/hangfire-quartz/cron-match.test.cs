var friday = new DateTime(2027, 1, 1, 9, 0, 0);
await Check.Test("любое время", () => Check.True(Cron.Matches("* * * * *", friday), "звёздочки подходят всегда"));
await Check.Test("будни в девять", () =>
{
    Check.True(Cron.Matches("0 9 * * 1-5", friday), "пятница, 9:00");
    Check.True(!Cron.Matches("0 9 * * 1-5", friday.AddDays(1)), "суббота не подходит");
    Check.True(!Cron.Matches("0 9 * * 1-5", friday.AddMinutes(1)), "9:01 не подходит");
});
await Check.Test("шаг", () =>
{
    Check.True(Cron.Matches("*/15 * * * *", friday.AddMinutes(45)), "45 делится на 15");
    Check.True(!Cron.Matches("*/15 * * * *", friday.AddMinutes(50)), "50 не делится на 15");
});
await Check.Test("список", () =>
{
    Check.True(Cron.Matches("0 9 1,15 * *", friday.AddDays(14)), "15-е число");
    Check.True(!Cron.Matches("0 9 1,15 * *", friday.AddDays(3)), "4-е число");
});
await Check.Test("список с диапазоном", () =>
{
    Check.True(Cron.Matches("0 9 1-3,7 * *", friday.AddDays(6)), "7-е число");
    Check.True(Cron.Matches("0 9 1-3,7 * *", friday.AddDays(1)), "2-е число");
    Check.True(!Cron.Matches("0 9 1-3,7 * *", friday.AddDays(4)), "5-е число");
});
