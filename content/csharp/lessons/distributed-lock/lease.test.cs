int time = 0;
LockStore Make() { time = 0; return new LockStore(() => time); }
await Check.Test("второй не войдёт", () =>
{
    var s = Make();
    Check.True(s.Acquire("отчёт", "A", 10), "свободно");
    Check.True(!s.Acquire("отчёт", "B", 10), "занято A");
    Check.True(s.Acquire("уборка", "B", 10), "другое имя свободно");
});
await Check.Test("срок вышел", () =>
{
    var s = Make();
    s.Acquire("отчёт", "A", 10);
    time = 10;
    Check.True(s.Acquire("отчёт", "B", 10), "срок A закончился");
    Check.True(!s.Release("отчёт", "A"), "A больше не владелец");
    Check.True(!s.Acquire("отчёт", "A", 10), "держит B");
});
await Check.Test("продление", () =>
{
    var s = Make();
    s.Acquire("отчёт", "A", 10);
    time = 8;
    Check.True(s.Acquire("отчёт", "A", 10), "владелец продлевает");
    time = 15;
    Check.True(!s.Acquire("отчёт", "B", 10), "срок продлён до 18");
});
await Check.Test("снятие", () =>
{
    var s = Make();
    s.Acquire("отчёт", "A", 10);
    Check.True(!s.Release("отчёт", "B"), "B не владелец");
    Check.True(s.Release("отчёт", "A"), "A снимает");
    Check.True(s.Acquire("отчёт", "B", 10), "снова свободно");
});
