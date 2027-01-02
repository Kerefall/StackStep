await Check.Test("с пропуском", () => Check.True(Grades.Average([5, null, 4]) == 4.5, "ожидалось 4.5"));
await Check.Test("без пропусков", () => Check.True(Grades.Average([3, 3]) == 3, "ожидалось 3"));
await Check.Test("все отсутствовали", () => Check.True(Grades.Average([null, null]) == null, "ожидался null"));
await Check.Test("пустой массив", () => Check.True(Grades.Average([]) == null, "ожидался null"));
