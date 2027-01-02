Bank Make()
{
    var b = new Bank();
    b.Open("А");
    b.Open("Б");
    b.Deposit("А", 500);
    return b;
}
await Check.Test("пополнение", () => Check.Equal(500, Make().Balance("А")));
await Check.Test("новый счёт пуст", () => Check.Equal(0, Make().Balance("Б")));
await Check.Test("перевод", () =>
{
    var b = Make();
    b.Transfer("А", "Б", 200);
    Check.Equal(300, b.Balance("А"));
    Check.Equal(200, b.Balance("Б"));
    Check.Equal("+500,-200", string.Join(",", b.History("А")));
});
await Check.Test("повторное открытие", () => Check.Throws<InvalidOperationException>(() => { Make().Open("А"); }));
await Check.Test("неверная сумма", () => Check.Throws<ArgumentOutOfRangeException>(() => { Make().Deposit("А", 0); }));
await Check.Test("неизвестный счёт", () => Check.Throws<KeyNotFoundException>(() => { Make().Balance("Я"); }));
await Check.Test("денег мало, ничего не изменилось", () =>
{
    var b = Make();
    Check.Throws<InvalidOperationException>(() => { b.Transfer("А", "Б", 501); });
    Check.Equal(500, b.Balance("А"));
    Check.Equal(0, b.History("Б").Count);
});
await Check.Test("перевод в никуда не списывает", () =>
{
    var b = Make();
    Check.Throws<KeyNotFoundException>(() => { b.Transfer("А", "Я", 100); });
    Check.Equal(500, b.Balance("А"));
});
await Check.Test("весь остаток", () =>
{
    var b = Make();
    b.Transfer("А", "Б", 500);
    Check.Equal(0, b.Balance("А"));
});
