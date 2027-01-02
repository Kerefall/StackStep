await Check.Test("запоминает по порядку", () =>
{
    var spy = new SpySender();
    spy.Send("a@b.ru", "раз"); spy.Send("c@d.ru", "два");
    Check.Equal("a@b.ru: раз|c@d.ru: два", string.Join("|", spy.Sent));
});
await Check.Test("сбой по адресу", () =>
{
    var spy = new SpySender();
    spy.Broken.Add("x@y.ru");
    Check.Throws<InvalidOperationException>(() => spy.Send("x@y.ru", "раз"));
    Check.Equal(0, spy.Sent.Count);
});
