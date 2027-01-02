await Check.Test("процент", () => Check.Equal(900, new PercentDiscount(10).Apply(1000)));
await Check.Test("сумма", () => Check.Equal(800, new FixedDiscount(200).Apply(1000)));
await Check.Test("не меньше нуля", () => Check.Equal(0, new FixedDiscount(200).Apply(50)));
await Check.Test("обе по очереди", () => Check.Equal(700, Checkout.Pay(1000, [new PercentDiscount(10), new FixedDiscount(200)])));
await Check.Test("порядок важен", () => Check.Equal(720, Checkout.Pay(1000, [new FixedDiscount(200), new PercentDiscount(10)])));
await Check.Test("без скидок", () => Check.Equal(500, Checkout.Pay(500, [])));
