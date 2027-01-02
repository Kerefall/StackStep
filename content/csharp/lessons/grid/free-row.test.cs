await Check.Test("второй ряд", () => Check.Equal(2, Hall.FreeRow(new int[,] { { 0, 1 }, { 0, 0 }, { 0, 0 } })));
await Check.Test("все заняты", () => Check.Equal(0, Hall.FreeRow(new int[,] { { 1, 1 }, { 0, 1 } })));
await Check.Test("первый ряд", () => Check.Equal(1, Hall.FreeRow(new int[,] { { 0, 0, 0 }, { 1, 0, 0 } })));
await Check.Test("занято первое место", () => Check.Equal(0, Hall.FreeRow(new int[,] { { 1, 0, 0 } })));
