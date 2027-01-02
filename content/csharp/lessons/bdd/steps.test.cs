await Check.Test("шаги выполняются", () =>
{
    int total = 0;
    var s = new Scenario();
    s.Step("добавить ", x => total += x);
    s.Step("убрать ", x => total -= x);
    s.Run("добавить 1000"); s.Run("убрать 100");
    Check.Equal(900, total);
});
await Check.Test("неизвестный шаг", () => Check.Throws<InvalidOperationException>(() => new Scenario().Run("станцевать 1")));
