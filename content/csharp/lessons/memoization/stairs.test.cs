await Check.Test("три ступени", () => Check.Equal(3L, Stairs.Ways(3)));
await Check.Test("четыре", () => Check.Equal(5L, Stairs.Ways(4)));
await Check.Test("ноль", () => Check.Equal(1L, Stairs.Ways(0)));
await Check.Test("одна", () => Check.Equal(1L, Stairs.Ways(1)));
await Check.Test("восемьдесят", () => Check.Equal(37889062373143906L, Stairs.Ways(80)));
