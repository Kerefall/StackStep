Встроенного контейнера хватает большинству проектов. Но есть две типичные просьбы.

**Зарегистрировать сорок сервисов не вручную.** Помогает **Scrutor**, дополнение к встроенному контейнеру:

```csharp
builder.Services.Scan(scan => scan
    .FromAssemblyOf<Library>()
    .AddClasses(c => c.Where(t => t.Name.EndsWith("Service")))
    .AsImplementedInterfaces()
    .WithScopedLifetime());

builder.Services.Decorate<IBookStore, CachedBookStore>();
```

`Scan` находит классы по правилу, `Decorate` оборачивает сервис другим: `CachedBookStore` получит прежний `IBookStore` в конструктор и добавит к нему кэш.

**Нужны особые возможности** — тогда контейнер заменяют. Самый известный сторонний — **Autofac**:

```csharp
builder.Host.UseServiceProviderFactory(new AutofacServiceProviderFactory());
builder.Host.ConfigureContainer<ContainerBuilder>(c =>
    c.RegisterType<Library>().AsSelf().InstancePerLifetimeScope());
```

Он умеет объединять регистрации в модули, внедрять через свойства, перехватывать вызовы. `InstancePerLifetimeScope` соответствует Scoped.

Обе библиотеки под лицензией MIT. Выбор по именам (`AddKeyedScoped`) с .NET 8 умеет и встроенный контейнер, ради него Autofac уже не нужен.
