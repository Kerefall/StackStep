await Check.Test("всё верно", () => Check.Equal(0, Runner.Run(x => x * 2, [(1, 2), (3, 6)]).Count));
await Check.Test("несовпадение", () =>
    Check.Equal("1000: ждали 900, получили 1000", string.Join("|", Runner.Run(x => x, [(5, 5), (1000, 900)]))));
await Check.Test("исключение не останавливает", () =>
    Check.Equal("0: ошибка|2: ждали 1, получили 5", string.Join("|", Runner.Run(x => 10 / x, [(0, 0), (10, 1), (2, 1)]))));
