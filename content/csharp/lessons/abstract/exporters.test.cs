List<(string, int)> data = [("Оля", 500), ("Ян", 20)];
await Check.Test("csv", () => Check.Equal("имя;сумма\nОля;500\nЯн;20", new CsvExporter().Export(data)));
await Check.Test("текст", () => Check.Equal("Отчёт\n- Оля: 500\n- Ян: 20", new TextExporter().Export(data)));
await Check.Test("без строк", () => Check.Equal("Отчёт", new TextExporter().Export([])));
