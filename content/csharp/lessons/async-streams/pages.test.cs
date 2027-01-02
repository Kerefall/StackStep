List<List<string>> pages = [["а", "б"], ["в"], []];
int calls = 0;
async Task<List<string>> Load(int n)
{
    calls++;
    await Task.Yield();
    return pages[n - 1];
}
await Check.Test("все элементы", async () =>
{
    calls = 0;
    List<string> got = [];
    await foreach (string s in Api.AllAsync(Load))
    {
        got.Add(s);
    }
    Check.Equal("а,б,в", string.Join(",", got));
    Check.Equal(3, calls);
});
await Check.Test("остановились раньше", async () =>
{
    calls = 0;
    await foreach (string s in Api.AllAsync(Load))
    {
        break;
    }
    Check.Equal(1, calls);
});
