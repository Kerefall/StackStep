await Check.Test("есть повтор", () => Check.Equal(3, Gate.FirstRepeat([7, 3, 5, 3, 7])));
await Check.Test("без повторов", () => Check.Equal(-1, Gate.FirstRepeat([1, 2, 3])));
await Check.Test("пусто", () => Check.Equal(-1, Gate.FirstRepeat([])));
await Check.Test("подряд", () => Check.Equal(9, Gate.FirstRepeat([9, 9])));
