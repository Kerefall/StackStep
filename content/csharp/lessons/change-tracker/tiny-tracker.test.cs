Tracker Make()
{
    var t = new Tracker();
    t.Attach(new Book(1, "Мы", 300));
    t.Attach(new Book(2, "Вий", 200));
    return t;
}
await Check.Test("нет изменений", () => Check.Equal(0, Make().Save().Count));
await Check.Test("все виды команд", () =>
{
    var t = Make();
    t.Add(new Book(3, "Нос", 100));
    t.Remove(2);
    t.Set(new Book(1, "Мы", 350));
    Check.Equal("UPDATE 1,DELETE 2,INSERT 3", string.Join(",", t.Save()));
});
await Check.Test("вернули как было", () =>
{
    var t = Make();
    t.Set(new Book(1, "Мы", 999));
    t.Set(new Book(1, "Мы", 300));
    Check.Equal(0, t.Save().Count);
});
await Check.Test("добавили и удалили", () =>
{
    var t = Make();
    t.Add(new Book(7, "А", 1));
    t.Remove(7);
    Check.Equal(0, t.Save().Count);
});
await Check.Test("добавили и изменили", () =>
{
    var t = Make();
    t.Add(new Book(7, "А", 1));
    t.Set(new Book(7, "А", 2));
    Check.Equal("INSERT 7", string.Join(",", t.Save()));
});
await Check.Test("повторное сохранение", () =>
{
    var t = Make();
    t.Remove(1);
    t.Save();
    Check.Equal(0, t.Save().Count);
});
