var today = new DateOnly(2027, 5, 10);
await Check.Test("только просроченные", () =>
{
    var spy = new SpySender();
    int sent = new Reminder(spy, today).Run([new("a@x.ru", new(2027, 5, 7)), new("b@x.ru", new(2027, 5, 20))]);
    Check.Equal(1, sent);
    Check.Equal("a@x.ru: Просрочено дней: 3", string.Join("|", spy.Sent));
});
await Check.Test("срок сегодня", () =>
{
    var spy = new SpySender();
    Check.Equal(0, new Reminder(spy, today).Run([new("a@x.ru", today)]));
    Check.Equal(0, spy.Sent.Count);
});
await Check.Test("через границу месяца", () =>
{
    var spy = new SpySender();
    new Reminder(spy, today).Run([new("a@x.ru", new(2027, 4, 30))]);
    Check.Equal("a@x.ru: Просрочено дней: 10", string.Join("|", spy.Sent));
});

class SpySender : ISender
{
    public List<string> Sent { get; } = [];
    public void Send(string email, string text) => Sent.Add($"{email}: {text}");
}
