await Check.Test("только вес", () => Check.Equal(200, Cargo.Cost(10)));
await Check.Test("своя ставка", () => Check.Equal(300, Cargo.Cost(10, 30)));
await Check.Test("хрупкий по имени", () => Check.Equal(700, Cargo.Cost(10, fragile: true)));
await Check.Test("все параметры", () => Check.Equal(550, Cargo.Cost(5, 10, true)));
