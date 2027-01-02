await Check.Test("сторона 300 на 240", () => Check.Equal(60, Floor.TileSide(300, 240)));
await Check.Test("плиток 300 на 240", () => Check.Equal(20, Floor.TileCount(300, 240)));
await Check.Test("квадратный пол", () => Check.Equal(1, Floor.TileCount(50, 50)));
await Check.Test("взаимно простые", () => Check.Equal(63, Floor.TileCount(7, 9)));
await Check.Test("первое меньше второго", () => Check.Equal(4, Floor.TileSide(4, 12)));
