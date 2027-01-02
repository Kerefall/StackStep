await Check.Test("вперёд", () => Check.Equal("шаги: 10", Turtle.Run("вперёд 10")));
await Check.Test("не число", () => Check.Equal("ошибка", Turtle.Run("вперёд быстро")));
await Check.Test("налево", () => Check.Equal("поворот: налево", Turtle.Run("поворот налево")));
await Check.Test("направо", () => Check.Equal("поворот: направо", Turtle.Run("поворот направо")));
await Check.Test("поворот в никуда", () => Check.Equal("ошибка", Turtle.Run("поворот назад")));
await Check.Test("стоп", () => Check.Equal("конец", Turtle.Run("стоп")));
await Check.Test("лишний аргумент", () => Check.Equal("ошибка", Turtle.Run("стоп сейчас")));
