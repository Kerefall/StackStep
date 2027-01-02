await Check.Test("сработало один раз", () =>
{
    List<int> calls = [];
    var shelf = new Shelf(10, 5);
    shelf.RunningLow += left => calls.Add(left);
    shelf.Take(3);
    shelf.Take(4);
    shelf.Take(1);
    Check.Equal("3", string.Join(",", calls));
    Check.Equal(2, shelf.Count);
});
await Check.Test("ровно на границе", () =>
{
    int calls = 0;
    var shelf = new Shelf(10, 5);
    shelf.RunningLow += _ => calls++;
    shelf.Take(5);
    Check.Equal(0, calls);
});
await Check.Test("не ниже нуля", () =>
{
    int last = -1;
    var shelf = new Shelf(3, 2);
    shelf.RunningLow += left => last = left;
    shelf.Take(50);
    Check.Equal(0, last);
});
await Check.Test("без подписчиков", () =>
{
    var shelf = new Shelf(3, 2);
    shelf.Take(2);
    Check.Equal(1, shelf.Count);
});
