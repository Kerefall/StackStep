var m = new Mediator();
m.Register<Sum, int>(r => r.A + r.B);
m.Register<Hello, string>(r => $"Привет, {r.Name}");
await Check.Test("число", () => Check.Equal(5, m.Send<int>(new Sum(2, 3))));
await Check.Test("строка", () => Check.Equal("Привет, Ида", m.Send<string>(new Hello("Ида"))));
await Check.Test("нет обработчика", () => Check.Throws<InvalidOperationException>(() => { m.Send<int>("текст"); }));
await Check.Test("второй обработчик", () => Check.Throws<InvalidOperationException>(() => m.Register<Sum, int>(r => 0)));

record Sum(int A, int B);
record Hello(string Name);
