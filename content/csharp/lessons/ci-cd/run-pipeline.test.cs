await Check.Test("всё прошло", () =>
    Check.Equal("build: ok|test: ok", string.Join("|", Pipeline.Run([("build", () => true), ("test", () => true)]))));
await Check.Test("после провала пропуск", () =>
{
    bool deployed = false;
    var report = Pipeline.Run([("test", () => false), ("deploy", () => { deployed = true; return true; })]);
    Check.Equal("test: fail|deploy: skip", string.Join("|", report));
    Check.True(!deployed, "выпуск не должен был выполниться");
});
