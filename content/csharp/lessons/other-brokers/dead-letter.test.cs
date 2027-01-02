await Check.Test("успех без повторов", () =>
{
    int calls = 0;
    Check.Equal(0, Processor.Run(["а", "б"], _ => { calls++; return true; }, 3).Count);
    Check.Equal(2, calls);
});
await Check.Test("плохое сообщение уходит в сторону", () =>
{
    int calls = 0;
    var dead = Processor.Run(["а", "плохое", "б"], m => { calls++; return m != "плохое"; }, 3);
    Check.Equal("плохое", string.Join(",", dead));
    Check.Equal(5, calls);
});
