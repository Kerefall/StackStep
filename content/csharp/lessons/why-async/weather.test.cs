async Task<int> Load(string city)
{
    await Task.Delay(1);
    return city.Length * 5;
}
await Check.Test("дождались", async () => Check.Equal("Омск: 20", await Weather.ReportAsync(Load, "Омск")));
await Check.Test("готовый результат", async () => Check.Equal("Тула: -3", await Weather.ReportAsync(_ => Task.FromResult(-3), "Тула")));
