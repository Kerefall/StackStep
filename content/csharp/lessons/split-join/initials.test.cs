await Check.Test("обычный случай", () => Check.Equal("Ахматова А. А.", Names.Short("Ахматова Анна Андреевна")));
await Check.Test("другие инициалы", () => Check.Equal("Менделеев Д. И.", Names.Short("Менделеев Дмитрий Иванович")));
await Check.Test("лишние пробелы", () => Check.Equal("Чехов А. П.", Names.Short("  Чехов  Антон   Павлович")));
