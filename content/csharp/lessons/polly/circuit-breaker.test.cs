var time = new DateTime(2027, 1, 1);
int calls = 0;
int Fail() { calls++; throw new TimeoutException(); }
CircuitBreaker Make() { time = new DateTime(2027, 1, 1); calls = 0; return new(2, TimeSpan.FromSeconds(30), () => time); }
string Try(CircuitBreaker b, Func<int> f)
{
    try { return $"{b.Run(f)}"; }
    catch (TimeoutException) { return "ошибка"; }
    catch (InvalidOperationException) { return "закрыто"; }
}
await Check.Test("размыкание", () =>
{
    var b = Make();
    Check.Equal("ошибка ошибка закрыто", $"{Try(b, Fail)} {Try(b, Fail)} {Try(b, Fail)}");
    Check.Equal(2, calls);
});
await Check.Test("успех обнуляет счётчик", () =>
{
    var b = Make();
    Check.Equal("ошибка 1 ошибка 1", $"{Try(b, Fail)} {Try(b, () => 1)} {Try(b, Fail)} {Try(b, () => 1)}");
});
await Check.Test("восстановление", () =>
{
    var b = Make();
    Try(b, Fail); Try(b, Fail);
    time = time.AddSeconds(29);
    Check.Equal("закрыто", Try(b, () => 1));
    time = time.AddSeconds(1);
    Check.Equal("1", Try(b, () => 1));
    Check.Equal("ошибка 1", $"{Try(b, Fail)} {Try(b, () => 1)}");
});
await Check.Test("неудачная проба", () =>
{
    var b = Make();
    Try(b, Fail); Try(b, Fail);
    time = time.AddSeconds(30);
    Check.Equal("ошибка закрыто", $"{Try(b, Fail)} {Try(b, () => 1)}");
});
