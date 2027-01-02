await Check.Test("чистый код", () => Check.Equal(0, Style.Check(["int a = 1;", new string('x', 100), ""]).Count));
await Check.Test("нарушения", () =>
    Check.Equal("2: space|3: long|4: long|4: space", string.Join("|", Style.Check(["a", "b ", new string('x', 101), new string('x', 101) + " "]))));
