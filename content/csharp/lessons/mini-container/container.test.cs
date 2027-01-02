Container Make(Lifetime lifetime)
{
    var c = new Container();
    c.Add(lifetime, _ => new Dep());
    c.Add(Lifetime.Transient, s => new User(s.Get<Dep>()));
    return c;
}
await Check.Test("transient", () =>
{
    var s = Make(Lifetime.Transient).CreateScope();
    Check.True(!ReferenceEquals(s.Get<Dep>(), s.Get<Dep>()), "объекты должны быть разными");
});
await Check.Test("scoped", () =>
{
    var c = Make(Lifetime.Scoped);
    var a = c.CreateScope();
    var b = c.CreateScope();
    Check.True(ReferenceEquals(a.Get<Dep>(), a.Get<Dep>()), "в одной области объект один");
    Check.True(!ReferenceEquals(a.Get<Dep>(), b.Get<Dep>()), "в разных областях объекты разные");
});
await Check.Test("singleton", () =>
{
    var c = Make(Lifetime.Singleton);
    Check.True(ReferenceEquals(c.CreateScope().Get<Dep>(), c.CreateScope().Get<Dep>()), "объект один на всех");
});
await Check.Test("вложенная зависимость", () =>
{
    var s = Make(Lifetime.Scoped).CreateScope();
    Check.True(ReferenceEquals(s.Get<User>().Dep, s.Get<Dep>()), "зависимость берётся из той же области");
});
await Check.Test("не зарегистрирован", () => Check.Throws<InvalidOperationException>(() => { new Container().CreateScope().Get<Dep>(); }));

class Dep { }
class User(Dep dep)
{
    public Dep Dep => dep;
}
