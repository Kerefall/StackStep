var taken = new DateOnly(2028, 2, 20);
await Check.Test("срок через високосный день", () => Check.Equal(new DateOnly(2028, 3, 5), Loans.Due(taken)));
await Check.Test("вовремя", () => Check.Equal(0, Loans.Fine(taken, new DateOnly(2028, 3, 5))));
await Check.Test("раньше срока", () => Check.Equal(0, Loans.Fine(taken, new DateOnly(2028, 2, 21))));
await Check.Test("на три дня позже", () => Check.Equal(15, Loans.Fine(taken, new DateOnly(2028, 3, 8))));
