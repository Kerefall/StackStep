Dictionary<string, string> v = new() { ["name"] = "Ира", ["bad"] = "<b>&", ["tricky"] = "{{name}}" };
await Check.Test("подстановка", () => Check.Equal("Привет, Ира!", Template.Render("Привет, {{ name }}!", v)));
await Check.Test("без пробелов и дважды", () => Check.Equal("Ира и Ира", Template.Render("{{name}} и {{name}}", v)));
await Check.Test("неизвестное имя", () => Check.Equal("[]", Template.Render("[{{ city }}]", v)));
await Check.Test("экранирование", () => Check.Equal("&lt;b&gt;&amp;", Template.Render("{{ bad }}", v)));
await Check.Test("не закрыто", () => Check.Equal("a {{ name", Template.Render("a {{ name", v)));
await Check.Test("значение не обрабатывается повторно", () => Check.Equal("{{name}}", Template.Render("{{ tricky }}", v)));
