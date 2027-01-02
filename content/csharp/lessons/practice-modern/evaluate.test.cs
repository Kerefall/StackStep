Expr e = new Mul(new Add(new Num(2), new Num(3)), new Num(4));
await Check.Test("число", () => Check.Equal(7, Calc.Eval(new Num(7))));
await Check.Test("вложенное", () => Check.Equal(20, Calc.Eval(e)));
await Check.Test("текст", () => Check.Equal("((2 + 3) * 4)", Calc.Show(e)));
await Check.Test("произведение справа", () => Check.Equal(14, Calc.Eval(new Add(new Num(2), new Mul(new Num(3), new Num(4))))));
await Check.Test("текст числа", () => Check.Equal("-5", Calc.Show(new Num(-5))));
