Func<Task> FailTimes(int n) => async () =>
{
    await Task.Yield();
    if (n-- > 0) throw new TimeoutException();
};
await Check.Test("по порядку", async () =>
{
    var q = new JobQueue(3);
    q.Enqueue("а", FailTimes(0)); q.Enqueue("б", FailTimes(0));
    await q.RunAsync();
    Check.Equal("а,б", string.Join(",", q.Done));
});
await Check.Test("повтор в конце очереди", async () =>
{
    var q = new JobQueue(3);
    q.Enqueue("а", FailTimes(2)); q.Enqueue("б", FailTimes(0));
    await q.RunAsync();
    Check.Equal("б,а", string.Join(",", q.Done));
    Check.Equal(0, q.Failed.Count);
});
await Check.Test("попытки закончились", async () =>
{
    var q = new JobQueue(3);
    q.Enqueue("а", FailTimes(3)); q.Enqueue("б", FailTimes(0));
    await q.RunAsync();
    Check.Equal("б", string.Join(",", q.Done));
    Check.Equal("а", string.Join(",", q.Failed));
});
