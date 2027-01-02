List<Result> data = [new("Ян", 10, 50), new("Ада", 10, 50), new("Лев", 30, 90), new("Ия", 10, 20)];
await Check.Test("весь порядок", () => Check.Equal("Лев,Ия,Ада,Ян", string.Join(",", Board.Top(data, 10))));
await Check.Test("первые два", () => Check.Equal("Лев,Ия", string.Join(",", Board.Top(data, 2))));
await Check.Test("ноль мест", () => Check.Equal(0, Board.Top(data, 0).Count));
