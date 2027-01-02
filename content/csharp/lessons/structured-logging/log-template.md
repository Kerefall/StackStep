В классе `LogTemplate` напишите `Render(string template, params object[] args)`. Верните кортеж `(string Text, Dictionary<string, object> Fields)`. Имена в скобках сопоставляются аргументам **по порядку**. Если аргументов не хватило, вставка остаётся как есть.

`Render("Заказ {Id} на {Sum}", 15, 900)` → `Заказ 15 на 900`, поля `Id` и `Sum`.
