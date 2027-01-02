await Check.Test("порядок шагов", () => Check.Equal(22, new Pipeline<int>().Add(x => x + 1).Add(x => x * 2).Run(10)));
await Check.Test("условие истинно", () => Check.Equal(0, new Pipeline<int>().Add(x => x + 1).AddIf(x => x > 10, x => 0).Run(10)));
await Check.Test("условие ложно", () => Check.Equal(6, new Pipeline<int>().Add(x => x + 1).AddIf(x => x > 10, x => 0).Run(5)));
await Check.Test("строки", () => Check.Equal("ПРИВЕТ!", new Pipeline<string>().Add(s => s.Trim()).Add(s => s.ToUpperInvariant()).Add(s => s + "!").Run(" привет ")));
await Check.Test("пустой конвейер", () => Check.Equal(7, new Pipeline<int>().Run(7)));
