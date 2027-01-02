Напишите `Config.Merge(List<Dictionary<string, string>> layers)`. Поздние слои перекрывают ранние. Ключи сравниваются **без учёта регистра**, а двойное подчёркивание в ключе заменяется двоеточием: `Shop__PageSize` — то же, что `shop:pagesize`.

Словарь без учёта регистра: `new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)`.
