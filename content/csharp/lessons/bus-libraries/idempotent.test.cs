await Check.Test("повтор пропускается", () =>
{
    var c = new Consumer();
    int runs = 0;
    Check.True(c.Handle(1, () => runs++), "первый раз выполняем");
    Check.True(!c.Handle(1, () => runs++), "повтор пропускаем");
    Check.Equal(1, runs);
});
await Check.Test("после ошибки можно повторить", () =>
{
    var c = new Consumer();
    Check.Throws<TimeoutException>(() => c.Handle(2, () => throw new TimeoutException()));
    Check.True(c.Handle(2, () => { }), "ошибочное сообщение нужно обработать снова");
});
