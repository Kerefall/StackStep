await Check.Test("карта без комиссии", () =>
{
    var w = new CardWallet(100);
    Check.True(w.Pay(100), "денег ровно хватает");
    Check.Equal(0, w.Balance);
});
await Check.Test("комиссия 2%", () =>
{
    var w = new CryptoWallet(2000);
    Check.True(w.Pay(1000), "денег хватает");
    Check.Equal(980, w.Balance);
});
await Check.Test("минимальная комиссия", () =>
{
    var w = new CryptoWallet(100);
    w.Pay(50);
    Check.Equal(45, w.Balance);
});
await Check.Test("не хватает на комиссию", () =>
{
    Wallet w = new CryptoWallet(100);
    Check.True(!w.Pay(100), "нужно 105");
    Check.Equal(100, w.Balance);
});
await Check.Test("неверная сумма", () =>
{
    var w = new CardWallet(100);
    Check.True(!w.Pay(0) && !w.Pay(-50), "сумма должна быть положительной");
    Check.Equal(100, w.Balance);
});
