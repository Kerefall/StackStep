await Check.Test("свободный склад", () => Check.Equal(10L, Warehouse.Paths(new int[3, 4])));
await Check.Test("стеллаж в середине", () => Check.Equal(2L, Warehouse.Paths(new[,] { { 0, 0, 0 }, { 0, 1, 0 }, { 0, 0, 0 } })));
await Check.Test("проход перекрыт", () => Check.Equal(0L, Warehouse.Paths(new[,] { { 0, 1 }, { 1, 0 } })));
await Check.Test("занят старт", () => Check.Equal(0L, Warehouse.Paths(new[,] { { 1, 0 }, { 0, 0 } })));
await Check.Test("занят финиш", () => Check.Equal(0L, Warehouse.Paths(new[,] { { 0, 0 }, { 0, 1 } })));
await Check.Test("одна клетка", () => Check.Equal(1L, Warehouse.Paths(new int[1, 1])));
await Check.Test("поле 30 на 30", () => Check.Equal(30067266499541040L, Warehouse.Paths(new int[30, 30])));
