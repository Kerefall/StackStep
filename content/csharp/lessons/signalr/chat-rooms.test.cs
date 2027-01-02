List<string> log = [];
Rooms Make()
{
    log.Clear();
    var r = new Rooms((id, text) => log.Add($"{id}:{text}"));
    r.Join("go", "c"); r.Join("go", "a"); r.Join("go", "b"); r.Join("sql", "a");
    return r;
}
string Log() => string.Join(" ", log);
await Check.Test("всем, кроме себя", () => { Make().Send("go", "a", "!"); Check.Equal("b:! c:!", Log()); });
await Check.Test("повторный вход", () => { var r = Make(); r.Join("go", "b"); r.Send("go", "a", "!"); Check.Equal("b:! c:!", Log()); });
await Check.Test("вышел из комнаты", () => { var r = Make(); r.Leave("go", "b"); r.Send("go", "a", "!"); Check.Equal("c:!", Log()); });
await Check.Test("отключился", () => { var r = Make(); r.Join("sql", "b"); r.Disconnect("a"); r.Send("go", "b", "!"); r.Send("sql", "b", "?"); Check.Equal("c:!", Log()); });
await Check.Test("чужой не пишет", () => { Make().Send("sql", "b", "!"); Check.Equal("", Log()); });
await Check.Test("нет комнаты", () => { var r = Make(); r.Leave("нет", "a"); r.Send("нет", "a", "!"); Check.Equal("", Log()); });
