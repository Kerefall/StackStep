await Check.Test("площадь", () => Check.Equal(12, new Room(3, 4).Area()));
await Check.Test("меньше", () => Check.True(new Room(2, 2).FitsIn(new Room(3, 3)), "4 не больше 9"));
await Check.Test("больше", () => Check.True(!new Room(5, 5).FitsIn(new Room(3, 3)), "25 больше 9"));
await Check.Test("равные", () => Check.True(new Room(2, 6).FitsIn(new Room(3, 4)), "площади равны"));
