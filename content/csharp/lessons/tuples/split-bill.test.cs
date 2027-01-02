await Check.Test("1250", () => Check.Equal((12, 50), Money.Split(1250)));
await Check.Test("меньше рубля", () => Check.Equal((0, 99), Money.Split(99)));
await Check.Test("ровно", () => Check.Equal((3, 0), Money.Split(300)));
await Check.Test("имена частей", () => Check.Equal(7, Money.Split(705).Rubles));
